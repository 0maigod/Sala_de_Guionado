import { db } from './src/db';
import * as schema from './src/db/schema';
import { randomUUID } from 'crypto';

const PROJECT_ID = '00000000-0000-0000-0000-000000000002';
const USER_ID = '00000000-0000-0000-0000-000000000001';

async function run() {
  console.log("Seeding agents for project", PROJECT_ID);

  // 1. Briefs and Connections
  const briefB = await db.insert(schema.agentExecutionBriefs).values({
    id: randomUUID(), stableKey: 'narrative-architect', version: 1, externalAgentConnectionId: randomUUID(),
    roleSummary: 'Narrative Architect', responsibilitiesJson: {}, prohibitionsJson: {}, outputContract: 'specialist-v1', outputContractVersion: '1.0', createdBy: USER_ID
  }).returning();

  const briefC = await db.insert(schema.agentExecutionBriefs).values({
    id: randomUUID(), stableKey: 'continuity-analyst', version: 1, externalAgentConnectionId: randomUUID(),
    roleSummary: 'Continuity Analyst', responsibilitiesJson: {}, prohibitionsJson: {}, outputContract: 'specialist-v1', outputContractVersion: '1.0', createdBy: USER_ID
  }).returning();

  const briefV = await db.insert(schema.agentExecutionBriefs).values({
    id: randomUUID(), stableKey: 'showrunner', version: 1, externalAgentConnectionId: randomUUID(),
    roleSummary: 'Showrunner', responsibilitiesJson: {}, prohibitionsJson: {}, outputContract: 'showrunner-v1', outputContractVersion: '1.0', createdBy: USER_ID
  }).returning();

  // Create connections
  const [connBartis] = await db.insert(schema.externalAgentConnections).values({
    id: briefB[0].externalAgentConnectionId, provider: 'openclaw', externalAgentId: 'bartis',
    displayNameSnapshot: 'BARTIS', status: 'available'
  }).returning();

  const [connConti] = await db.insert(schema.externalAgentConnections).values({
    id: briefC[0].externalAgentConnectionId, provider: 'openclaw', externalAgentId: 'conti',
    displayNameSnapshot: 'CONTINUISTA', status: 'available'
  }).returning();

  const [connVonclo] = await db.insert(schema.externalAgentConnections).values({
    id: briefV[0].externalAgentConnectionId, provider: 'openclaw', externalAgentId: 'vonclo',
    displayNameSnapshot: 'VONCLO', status: 'available'
  }).returning();

  // 2. Assignments
  await db.insert(schema.projectAgentAssignments).values([
    {
      projectId: PROJECT_ID, externalAgentConnectionId: connBartis.id, executionRole: 'specialist',
      executionBriefId: briefB[0].id, outputContract: 'specialist-v1', required: true, displayOrder: 1
    },
    {
      projectId: PROJECT_ID, externalAgentConnectionId: connConti.id, executionRole: 'specialist',
      executionBriefId: briefC[0].id, outputContract: 'specialist-v1', required: true, displayOrder: 2
    },
    {
      projectId: PROJECT_ID, externalAgentConnectionId: connVonclo.id, executionRole: 'showrunner',
      executionBriefId: briefV[0].id, outputContract: 'showrunner-v1', required: true, displayOrder: 3
    }
  ]);

  console.log("Agents assigned successfully.");
  process.exit(0);
}

run().catch(console.error);
