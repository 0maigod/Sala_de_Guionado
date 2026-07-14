import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '@/db';
import { projectMembers, projects, revisions } from '@/db/schema/core';
import { narrativeDirectionExplorations } from '@/db/schema/narrative_directions';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs } from '@/db/schema/agents';
import { RequestNarrativeDirectionCandidateUseCase } from '@/modules/narrative_directions/application/RequestNarrativeDirectionCandidateUseCase';
import crypto from 'crypto';
import { eq, sql } from 'drizzle-orm';

/**
 * NOTA DE KNOWN ISSUE:
 * Este test de integración interactúa con modelos locales reales (OpenClaw/Ollama).
 * Vitest puede producir FALSOS NEGATIVOS (saliendo prematuramente con exit code 0)
 * para inferencias prolongadas debido a los worker threads o timers del test runner.
 * 
 * Las pruebas pesadas de E2E reales deben ejecutarse mediante el acceptance runner separado:
 * `npm run test:directions-openclaw-real`
 */
describe('Real OpenClaw Integration - Narrative Directions (PR 3)', () => {
  let projectId: string;
  let userId: string;
  let explorationId: string;
  let baseRevisionId: string;

  beforeAll(async () => {
    projectId = crypto.randomUUID();
    userId = crypto.randomUUID();
    explorationId = crypto.randomUUID();

    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, ${userId} || '@test-nd.com') ON CONFLICT DO NOTHING`);
    await db.insert(projects).values({ id: projectId, name: 'Test ND OpenClaw' });
    
    baseRevisionId = crypto.randomUUID();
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
      stableKey: `dummy-brief-nd-${crypto.randomUUID()}`,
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
      // Make BARTIS optional so the failure policy can be verified if it fails
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extBartisId, executionRole: 'specialist', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true, required: false },
      // Make VONCLO required as the showrunner
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extVoncloId, executionRole: 'showrunner', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true, required: true }
    ]);

    await db.insert(narrativeDirectionExplorations).values({
      id: explorationId,
      projectId,
      questionnaireKey: 'narrative-exploration-v1',
      questionnaireVersion: '1.0',
      createdBy: userId
    });
  });

  it('executes the full writers room workflow for narrative directions', async () => {
    const candidateUseCase = new RequestNarrativeDirectionCandidateUseCase();
    const clientActionId = crypto.randomUUID();

    const { perspectiveSessionId, result } = await candidateUseCase.execute(
      projectId,
      userId,
      explorationId,
      'alternative',
      clientActionId,
      baseRevisionId
    );

    expect(perspectiveSessionId).toBeDefined();
    expect(result).toBeDefined();
    expect(result.fields).toBeDefined();
    expect(result.fields.length).toBeGreaterThan(0);
    expect(result.fields[0].sectionKey).toBeDefined();
  }, 600000);
});
