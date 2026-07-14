import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '@/db';
import { projectMembers, projects } from '@/db/schema/core';
import { characterDrafts } from '@/db/schema/character_drafts';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { RequestRelationshipCompletionCandidateUseCase } from '@/modules/characters/application/relationships/RequestRelationshipCompletionCandidateUseCase';
import { ApplyRelationshipCompletionCandidateUseCase } from '@/modules/characters/application/relationships/ApplyRelationshipCompletionCandidateUseCase';
import { CreateCharacterRelationshipDraftUseCase } from '@/modules/characters/application/relationships/CreateCharacterRelationshipDraftUseCase';
import { narrativeArtifacts } from '@/db/schema/artifacts';
import crypto from 'crypto';
import { eq, sql } from 'drizzle-orm';
import * as executorModule from '@/modules/ai/infrastructure/createOpenClawExecutor';
import { vi } from 'vitest';

const mockExecute = vi.fn();
vi.spyOn(executorModule, 'createOpenClawExecutor').mockReturnValue({
  execute: mockExecute
} as any);

describe('Canon Protection', () => {
  let projectId: string;
  let userId: string;
  let charAId: string;
  let charBId: string;
  let draftId: string;

  beforeAll(async () => {
    projectId = crypto.randomUUID();
    userId = crypto.randomUUID();
    charAId = crypto.randomUUID();
    charBId = crypto.randomUUID();

    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, ${userId} || '@test.com') ON CONFLICT DO NOTHING`);
    await db.insert(projects).values({ id: projectId, name: 'Test Canon',  currentRevisionId: null });
    await db.insert(projectMembers).values({ projectId, userId, role: 'owner' });

    await db.insert(characterDrafts).values([
      { id: charAId, projectId, provisionalName: 'Char A', questionnaireKey: 'character-exploration-v1', questionnaireVersion: '1.0', createdBy: userId },
      { id: charBId, projectId, provisionalName: 'Char B', questionnaireKey: 'character-exploration-v1', questionnaireVersion: '1.0', createdBy: userId }
    ]);

    const createUseCase = new CreateCharacterRelationshipDraftUseCase();
    const result = await createUseCase.execute(projectId, userId, charAId, charBId);
    draftId = result.relationship.id;
  });

  it('ensures writers room workflow does not modify the narrative canon', async () => {
    // Check canon before
    const [projectBefore] = await db.select().from(projects).where(eq(projects.id, projectId));
    const revisionIdBefore = projectBefore.currentRevisionId;

    mockExecute.mockResolvedValue({
      rawOutput: JSON.stringify({
        fields: [
          {
            sectionKey: "feelings",
            perspective: "shared",
            outcome: "proposed",
            content: "They feel mutual respect.",
            baseFieldVersionId: null,
            isPremature: false,
            missingPrerequisites: [],
            evidenceReferences: []
          }
        ],
        warnings: []
      }),
      durationMs: 100,
      provider: 'mock',
      model: 'mock'
    });

    const candidateUseCase = new RequestRelationshipCompletionCandidateUseCase();
    const clientActionId = crypto.randomUUID();

    // Call execution
    const stream = await candidateUseCase.execute(
      projectId,
      userId,
      draftId,
      clientActionId,
      'missing_fields',
      'quick'
    );
    // Exhaust stream to wait for completion
    const reader = stream.getReader();
    while (true) {
      const { done } = await reader.read();
      if (done) break;
    }

    // Get the artifact
    const artifacts = await db.select().from(narrativeArtifacts).where(eq(narrativeArtifacts.clientActionId, clientActionId));
    expect(artifacts.length).toBe(1);

    const applyUseCase = new ApplyRelationshipCompletionCandidateUseCase();
    await applyUseCase.execute(projectId, userId, draftId, artifacts[0].id, crypto.randomUUID(), [
      {
        sectionKey: "feelings",
        perspective: "shared",
        baseFieldVersionId: null
      }
    ]);

    // Check canon after
    const [projectAfter] = await db.select().from(projects).where(eq(projects.id, projectId));
    
    // projects.currentRevisionId should remain unchanged
    expect(projectAfter.currentRevisionId).toBe(revisionIdBefore);
    // In this MVP structure, we don't even have characters table initialized, but if we did, they wouldn't be touched.
  });
});
