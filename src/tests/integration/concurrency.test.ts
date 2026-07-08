import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '@/db';
import { characterDrafts } from '@/db/schema/character_drafts';
import { projectMembers, projects } from '@/db/schema/core';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { CreateCharacterRelationshipDraftUseCase } from '@/modules/characters/application/relationships/CreateCharacterRelationshipDraftUseCase';
import { SaveRelationshipDraftFieldUseCase, ConflictError } from '@/modules/characters/application/relationships/SaveRelationshipDraftFieldUseCase';
import crypto from 'crypto';
import { eq, and, isNull, sql } from 'drizzle-orm';

describe('Relationship Exploration - Concurrency & OCC Integration', () => {
  let projectId: string;
  let userId: string;
  let charAId: string;
  let charBId: string;
  let draftId: string;
  let fieldId: string;

  const createUseCase = new CreateCharacterRelationshipDraftUseCase();
  const saveUseCase = new SaveRelationshipDraftFieldUseCase();

  beforeAll(async () => {
    // 1. Setup test data
    projectId = crypto.randomUUID();
    userId = crypto.randomUUID();
    charAId = crypto.randomUUID();
    charBId = crypto.randomUUID();

    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, ${userId} || '@test.com')`);
    await db.insert(projects).values({ id: projectId, name: 'Test Project', createdBy: userId });
    await db.insert(projectMembers).values({ projectId, userId, role: 'owner' });

    await db.insert(characterDrafts).values([
      { id: charAId, projectId, provisionalName: 'Char A', createdBy: userId, questionnaireKey: 'character-exploration-v1', questionnaireVersion: '1.0' },
      { id: charBId, projectId, provisionalName: 'Char B', createdBy: userId, questionnaireKey: 'character-exploration-v1', questionnaireVersion: '1.0' }
    ]);

    // 2. Create relationship
    const result = await createUseCase.execute(projectId, userId, charAId, charBId);
    draftId = result.relationship.id;

    // 3. Get a specific field
    const [field] = await db.select()
      .from(characterRelationshipDraftFields)
      .where(and(eq(characterRelationshipDraftFields.relationshipDraftId, draftId), eq(characterRelationshipDraftFields.sectionKey, 'needs'), eq(characterRelationshipDraftFields.perspective, 'a_to_b')));
    
    fieldId = field.id;
  });

  it('handles concurrent saves correctly (OCC)', async () => {
    // Client A and B start with no version (baseFieldVersionId = null)
    const baseVersionId = null;

    // Client A saves
    const actionA = crypto.randomUUID();
    const resultA = await saveUseCase.execute(projectId, userId, draftId, 'needs', 'a_to_b', actionA, {
      content: 'A needs B to be quiet',
      answerStatus: 'open',
      interactionMode: 'manual',
      baseFieldVersionId: baseVersionId,
      provenance: 'user'
    });

    expect(resultA.isNew).toBe(true);
    const versionA = resultA.version.id;

    // Client B attempts to save based on the same obsolete base (null)
    const actionB = crypto.randomUUID();
    await expect(saveUseCase.execute(projectId, userId, draftId, 'needs', 'a_to_b', actionB, {
      content: 'A needs B to leave',
      answerStatus: 'open',
      interactionMode: 'manual',
      baseFieldVersionId: baseVersionId,
      provenance: 'user'
    })).rejects.toThrowError(ConflictError);

    // Client B resolves conflict by keeping their version, but using versionA as base
    const actionBResolved = crypto.randomUUID();
    const resultBResolved = await saveUseCase.execute(projectId, userId, draftId, 'needs', 'a_to_b', actionBResolved, {
      content: 'A needs B to leave',
      answerStatus: 'open',
      interactionMode: 'manual',
      baseFieldVersionId: versionA, // New valid base
      provenance: 'user'
    });

    expect(resultBResolved.isNew).toBe(true);
    expect(resultBResolved.version.baseFieldVersionId).toBe(versionA);

    // Verify in DB that only one successor exists for baseVersionId (null)
    const successorsOfNull = await db.select()
      .from(characterRelationshipDraftFieldVersions)
      .where(and(eq(characterRelationshipDraftFieldVersions.fieldId, fieldId), isNull(characterRelationshipDraftFieldVersions.baseFieldVersionId)));
    
    expect(successorsOfNull.length).toBe(1);
  });

  it('rejects save if relationship is archived concurrently', async () => {
    // Archive it
    await db.update(characterRelationshipDrafts).set({ archivedAt: new Date() }).where(eq(characterRelationshipDrafts.id, draftId));

    const action = crypto.randomUUID();
    await expect(saveUseCase.execute(projectId, userId, draftId, 'needs', 'b_to_a', action, {
      content: 'B needs A',
      answerStatus: 'open',
      interactionMode: 'manual',
      baseFieldVersionId: null,
      provenance: 'user'
    })).rejects.toThrowError('Cannot mutate an archived relationship');

    // Restore it
    await db.update(characterRelationshipDrafts).set({ archivedAt: null }).where(eq(characterRelationshipDrafts.id, draftId));
  });

  it('rejects save if a character is archived concurrently', async () => {
    // Archive character
    await db.update(characterDrafts).set({ archivedAt: new Date() }).where(eq(characterDrafts.id, charAId));

    const action = crypto.randomUUID();
    await expect(saveUseCase.execute(projectId, userId, draftId, 'needs', 'b_to_a', action, {
      content: 'B needs A',
      answerStatus: 'open',
      interactionMode: 'manual',
      baseFieldVersionId: null,
      provenance: 'user'
    })).rejects.toThrowError('Cannot mutate a relationship when one of the characters is archived');

    // Restore
    await db.update(characterDrafts).set({ archivedAt: null }).where(eq(characterDrafts.id, charAId));
  });
});
