import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '@/db';
import { projectMembers, projects, revisions } from '@/db/schema/core';
import { characterDrafts } from '@/db/schema/character_drafts';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs } from '@/db/schema/agents';
import { RequestRelationshipCompletionCandidateUseCase } from '@/modules/characters/application/relationships/RequestRelationshipCompletionCandidateUseCase';
import { CreateCharacterRelationshipDraftUseCase } from '@/modules/characters/application/relationships/CreateCharacterRelationshipDraftUseCase';
import crypto from 'crypto';
import { eq, sql } from 'drizzle-orm';

describe('Real OpenClaw Integration (Opt-in)', () => {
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
    await db.insert(projects).values({ id: projectId, name: 'Test ND OptIn' });
    
    const baseRevisionId = crypto.randomUUID();
    await db.insert(revisions).values({ id: baseRevisionId, projectId, revisionNumber: 1, authorId: userId, reason: 'Initial draft' });
    await db.update(projects).set({ currentRevisionId: baseRevisionId }).where(eq(projects.id, projectId));
    await db.insert(projectMembers).values({ projectId, userId, role: 'owner' });

    await db.insert(externalAgentConnections).values([
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'BARTIS', status: 'available', displayNameSnapshot: 'Bartis' },
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'VONCLO', status: 'available', displayNameSnapshot: 'Vonclo' }
    ]).onConflictDoNothing();

    const conns = await db.select().from(externalAgentConnections);
    const extBartisId = conns.find(c => c.externalAgentId === 'BARTIS')!.id;
    const extVoncloId = conns.find(c => c.externalAgentId === 'VONCLO')!.id;

    const dummyBriefId = crypto.randomUUID();
    await db.insert(agentExecutionBriefs).values({
      id: dummyBriefId,
      stableKey: `dummy-brief-openclaw-${crypto.randomUUID()}`,
      version: 1,
      externalAgentConnectionId: extBartisId,
      roleSummary: 'Test role',
      responsibilitiesJson: [],
      prohibitionsJson: [],
      outputContract: 'test-contract',
      outputContractVersion: '1.0',
      createdBy: userId
    });

    await db.insert(projectAgentAssignments).values([
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extBartisId, executionRole: 'specialist', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true },
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extVoncloId, executionRole: 'showrunner', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true }
    ]);

    await db.insert(characterDrafts).values([
      { id: charAId, projectId, provisionalName: 'Char A', createdBy: userId, questionnaireKey: 'character-exploration-v1', questionnaireVersion: '1.0' },
      { id: charBId, projectId, provisionalName: 'Char B', createdBy: userId, questionnaireKey: 'character-exploration-v1', questionnaireVersion: '1.0' }
    ]);

    const createUseCase = new CreateCharacterRelationshipDraftUseCase();
    const result = await createUseCase.execute(projectId, userId, charAId, charBId);
    draftId = result.relationship.id;
  });

  it('executes the full writers room workflow with real agents in OpenClaw', async () => {
    // Escenario: Test de aceptación (skipeado por defecto) invocando a los agentes reales en OpenClaw 
    const candidateUseCase = new RequestRelationshipCompletionCandidateUseCase();
    const clientActionId = crypto.randomUUID();

    const stream = await candidateUseCase.execute(
      projectId,
      userId,
      draftId,
      clientActionId,
      'missing_fields',
      'writers_room'
    );

    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let events: any[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const eventJson = decoder.decode(value);
      // In a real scenario, these would be JSON strings delimited by newlines
      // For now we just push them
      if (eventJson.trim()) {
        events.push(JSON.parse(eventJson));
      }
    }

    // Must have successfully generated the artifact
    const readyEvent = events.find(e => e.type === 'artifact_ready');
    expect(readyEvent).toBeDefined();
    expect(readyEvent.payload.status).toBe('completed');

  }, 300000); // 5 minutes timeout
});
