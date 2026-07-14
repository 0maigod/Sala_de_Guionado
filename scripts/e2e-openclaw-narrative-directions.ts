import { db } from '../src/db';
import { projectMembers, projects, revisions } from '../src/db/schema/core';
import { narrativeDirectionExplorations, narrativeDirectionDrafts } from '../src/db/schema/narrative_directions';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs, perspectiveSessions, specialistPerspectives, mechanicalPerspectiveBundles } from '../src/db/schema/agents';
import { agentRuns } from '../src/db/schema/impact';
import { RequestNarrativeDirectionCandidateUseCase } from '../src/modules/narrative_directions/application/RequestNarrativeDirectionCandidateUseCase';
import crypto from 'crypto';
import { eq, sql } from 'drizzle-orm';

async function run() {
  console.log('--- Starting Real OpenClaw Integration (Standalone) ---');
  const projectId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  const explorationId = crypto.randomUUID();
  let baseRevisionId = crypto.randomUUID();

  try {
    console.log('Setting up database data...');
    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, ${userId} || '@test-nd-standalone.com') ON CONFLICT DO NOTHING`);
    await db.insert(projects).values({ id: projectId, name: 'Test ND OpenClaw Standalone'});
    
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
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extBartisId, executionRole: 'specialist', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true, required: false },
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extVoncloId, executionRole: 'showrunner', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true, required: true }
    ]);

    await db.insert(narrativeDirectionExplorations).values({
      id: explorationId,
      projectId,
      questionnaireKey: 'narrative-exploration-v1',
      questionnaireVersion: '1.0',
      createdBy: userId
    });

    console.log('Database setup complete. Executing RequestNarrativeDirectionCandidateUseCase...');
    const candidateUseCase = new RequestNarrativeDirectionCandidateUseCase();
    const clientActionId = crypto.randomUUID();

    const startTime = Date.now();
    const { perspectiveSessionId, result } = await candidateUseCase.execute(
      projectId,
      userId,
      explorationId,
      'alternative',
      clientActionId,
      baseRevisionId
    );
    const duration = Date.now() - startTime;
    console.log(`Use case completed in ${duration}ms!`);

    console.log('--- Verifying Database Post-Execution State ---');
    
    const session = await db.select().from(perspectiveSessions).where(eq(perspectiveSessions.id, perspectiveSessionId)).execute();
    if (session.length === 0) throw new Error('PerspectiveSession not found');
    console.log('✅ PerspectiveSession created');

    const perspectives = await db.select().from(specialistPerspectives).where(eq(specialistPerspectives.perspectiveSessionId, perspectiveSessionId)).execute();
    if (perspectives.length === 0) throw new Error('No specialist_perspectives found');
    console.log(`✅ specialist_perspectives persisted: ${perspectives.length} found`);
    
    // We can infer agentRuns were inserted successfully if perspectives exist, as they are linked by agentRunId.

    const bundles = await db.select().from(mechanicalPerspectiveBundles).where(eq(mechanicalPerspectiveBundles.perspectiveSessionId, perspectiveSessionId)).execute();
    if (bundles.length === 0) throw new Error('No mechanical_perspective_bundle found');
    console.log('✅ mechanical_perspective_bundle created');

    const candidates = await db.select().from(narrativeDirectionDrafts).where(eq(narrativeDirectionDrafts.explorationId, explorationId)).execute();
    if (candidates.length === 0) throw new Error('No narrative direction candidate persisted');
    console.log('✅ narrative direction candidate persisted');

    const proj = await db.select().from(projects).where(eq(projects.id, projectId)).execute();
    if (proj[0].currentRevisionId !== baseRevisionId) throw new Error('currentRevisionId was changed illegally!');
    console.log('✅ currentRevisionId remains unchanged');

    console.log('--- ALL VERIFICATIONS PASSED ---');
    console.log('Result payload summary:', result.proposedTitle);
    process.exit(0);
  } catch (error) {
    console.error('Execution Failed:', error);
    process.exit(1);
  }
}

run();
