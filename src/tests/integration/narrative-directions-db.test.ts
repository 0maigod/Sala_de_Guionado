import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '../../db';
import { 
  projects, 
  users, 
  narrativeDirectionExplorations, 
  narrativeDirectionDrafts, 
  narrativeDirectionDraftFields, 
  narrativeDirectionDraftFieldVersions,
  narrativeDirectionSelectionEvents,
  narrativeDirectionDraftSources
} from '../../db/schema';
import crypto from 'crypto';
import { eq, sql } from 'drizzle-orm';

describe('Narrative Directions PostgreSQL Constraints', () => {
  let projectId: string;
  let userId: string;

  beforeAll(async () => {
    projectId = crypto.randomUUID();
    userId = crypto.randomUUID();
    
    await db.insert(users).values({ id: userId, email: 'test_nd@test.com' });
    const [p] = await db.insert(projects).values({
      id: projectId,
      name: 'Test Project'
    }).returning();
  });

  afterAll(async () => {
    // Truncate bypasses the row-level prevent_version_updates trigger
    await db.execute(sql`TRUNCATE TABLE narrative_direction_explorations CASCADE;`);
    await db.delete(projects).where(eq(projects.id, projectId));
    await db.delete(users).where(eq(users.id, userId));
  });

  it('enforces exploration uniqueness per project and questionnaire', async () => {
    const explorationId1 = crypto.randomUUID();
    await db.insert(narrativeDirectionExplorations).values({
      id: explorationId1,
      projectId,
      questionnaireKey: 'test_q',
      questionnaireVersion: '1',
      createdBy: userId,
    });

    // Attempting to insert another active exploration for the same project/key should fail
    const explorationId2 = crypto.randomUUID();
    await expect(db.insert(narrativeDirectionExplorations).values({
      id: explorationId2,
      projectId,
      questionnaireKey: 'test_q',
      questionnaireVersion: '1',
      createdBy: userId,
    })).rejects.toThrow();

    // Archiving the first one should allow the second one
    await db.update(narrativeDirectionExplorations).set({ archivedAt: new Date() }).where(eq(narrativeDirectionExplorations.id, explorationId1));

    await expect(db.insert(narrativeDirectionExplorations).values({
      id: explorationId2,
      projectId,
      questionnaireKey: 'test_q',
      questionnaireVersion: '1',
      createdBy: userId,
    })).resolves.not.toThrow();
  });

  it('enforces composite FK for draft exploration to prevent cross-project leaks', async () => {
    const explorationId = crypto.randomUUID();
    await db.insert(narrativeDirectionExplorations).values({
      id: explorationId,
      projectId,
      questionnaireKey: 'test_q2',
      questionnaireVersion: '1',
      createdBy: userId,
    });

    const otherProjectId = crypto.randomUUID();
    await db.insert(projects).values({ id: otherProjectId, name: 'Other' });

    // Try to create a draft pointing to explorationId but otherProjectId (cross-project leak)
    await expect(db.insert(narrativeDirectionDrafts).values({
      id: crypto.randomUUID(),
      explorationId,
      projectId: otherProjectId, // Mismatch!
      title: 'Hacked Draft',
      createdBy: userId,
    })).rejects.toThrow(); // Should fail composite FK
  });

  it('enforces composite FK for field versions OCC (baseFieldVersionId must belong to same fieldId)', async () => {
    // Setup Draft & Fields
    const explorationId = crypto.randomUUID();
    await db.insert(narrativeDirectionExplorations).values({
      id: explorationId,
      projectId,
      questionnaireKey: 'test_q3',
      questionnaireVersion: '1',
      createdBy: userId,
    });

    const draftId = crypto.randomUUID();
    await db.insert(narrativeDirectionDrafts).values({
      id: draftId,
      explorationId,
      projectId,
      title: 'Test Draft',
      createdBy: userId,
    });

    const field1Id = crypto.randomUUID();
    await db.insert(narrativeDirectionDraftFields).values({
      id: field1Id,
      directionDraftId: draftId,
      sectionKey: 'tone_and_atmosphere',
    });

    const field2Id = crypto.randomUUID();
    await db.insert(narrativeDirectionDraftFields).values({
      id: field2Id,
      directionDraftId: draftId,
      sectionKey: 'conflict_engine',
    });

    const version1Id = crypto.randomUUID();
    await db.insert(narrativeDirectionDraftFieldVersions).values({
      id: version1Id,
      fieldId: field1Id,
      content: 'Hello',
      answerStatus: 'open',
      interactionMode: 'manual',
      provenance: 'user',
      clientActionId: crypto.randomUUID(),
      createdBy: userId,
    });

    // Try to use version1Id as base for field2Id
    await expect(db.insert(narrativeDirectionDraftFieldVersions).values({
      id: crypto.randomUUID(),
      fieldId: field2Id, // Mismatch!
      baseFieldVersionId: version1Id,
      content: 'World',
      answerStatus: 'open',
      interactionMode: 'manual',
      provenance: 'user',
      clientActionId: crypto.randomUUID(),
      createdBy: userId,
    })).rejects.toThrow();
  });
});
