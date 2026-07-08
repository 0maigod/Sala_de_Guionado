import { db } from './src/db';
import { externalAgentConnections, projectAgentAssignments, perspectiveSessions } from './src/db/schema/agents';
import { agentRuns } from './src/db/schema/impact';
import { eq, inArray, and } from 'drizzle-orm';

async function run() {
  // 1. Mark continuista connections as 'unavailable' explicitly if they aren't already
  await db.update(externalAgentConnections)
    .set({ status: 'unavailable', metadataJson: { note: 'Simulated agent removed per architecture rules' } })
    .where(eq(externalAgentConnections.externalAgentId, 'continuista'));

  // 2. Mark agent runs executed by the simulated continuista as validationStatus = 'invalidated' or 'simulated'
  // Or add an error code to them. The schema has errorCode: varchar.
  await db.update(agentRuns)
    .set({ 
      validationStatus: 'failed',
      errorCode: 'INVALIDATED_SIMULATED_AGENT'
    })
    .where(
      inArray(agentRuns.id, 
        db.select({ id: agentRuns.id })
          .from(agentRuns)
          .innerJoin(projectAgentAssignments, eq(agentRuns.executionBriefId, projectAgentAssignments.executionBriefId))
          .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
          .where(eq(externalAgentConnections.externalAgentId, 'continuista'))
      )
    );

  console.log('History marked as invalid for simulated agents.');
}
run().catch(console.error).then(() => process.exit(0));
