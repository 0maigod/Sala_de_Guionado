
import { db } from './src/db';
import { projects } from './src/db/schema/core';
import { externalAgentConnections, projectAgentAssignments, agentExecutionBriefs } from './src/db/schema/agents';
import { randomUUID } from 'crypto';

async function seed() {
  console.log('Seeding agents...');
  
  // 1. Create a dummy project
  const projectId = randomUUID();
  await db.insert(projects).values({
    id: projectId,
    name: 'Test Project',
  });

  // 2. Create BARTIS connection
  let bartisConnId = randomUUID();
  await db.insert(externalAgentConnections).values({
    id: bartisConnId,
    provider: 'openclaw',
    externalAgentId: 'bartis',
    displayNameSnapshot: 'BARTIS',
    status: 'available',
  }).onConflictDoNothing();
  
  // fetch the actual id if it already existed
  const existingBartis = await db.query.externalAgentConnections.findFirst({
    where: (c, { eq, and }) => and(eq(c.provider, 'openclaw'), eq(c.externalAgentId, 'bartis'))
  });
  if (existingBartis) bartisConnId = existingBartis.id;

  // 3. Create BARTIS Brief
  const bartisBriefId = randomUUID();
  await db.insert(agentExecutionBriefs).values({
    id: bartisBriefId,
    stableKey: 'bartis-specialist',
    version: 1,
    externalAgentConnectionId: bartisConnId,
    roleSummary: 'Dramaturgo especialista de la sala',
    responsibilitiesJson: [
      'Analizar conflicto',
      'Analizar objetivos y obstáculos',
      'Evaluar progresión y estructura'
    ],
    prohibitionsJson: [
      'No escribir la versión narrativa final',
      'No modificar el canon',
      'No leer perspectivas de otros especialistas',
      'No llamar a otros agentes'
    ],
    outputContract: 'specialist-perspective',
    outputContractVersion: '1',
    status: 'active',
    createdBy: randomUUID(),
  });

  // 4. Assign BARTIS
  const bartisAssignmentId = randomUUID();
  await db.insert(projectAgentAssignments).values({
    id: bartisAssignmentId,
    projectId,
    externalAgentConnectionId: bartisConnId,
    executionRole: 'specialist',
    executionBriefId: bartisBriefId,
    outputContract: 'specialist-perspective',
    required: true,
  });

  // 5. Create CONTINUISTA connection
  let continuistaConnId = randomUUID();
  await db.insert(externalAgentConnections).values({
    id: continuistaConnId,
    provider: 'openclaw',
    externalAgentId: 'continuista', // we assume continuista exists in openclaw for the test
    displayNameSnapshot: 'CONTINUISTA',
    status: 'available',
  }).onConflictDoNothing();

  const existingContinuista = await db.query.externalAgentConnections.findFirst({
    where: (c, { eq, and }) => and(eq(c.provider, 'openclaw'), eq(c.externalAgentId, 'continuista'))
  });
  if (existingContinuista) continuistaConnId = existingContinuista.id;

  // 6. Create CONTINUISTA Brief
  const continuistaBriefId = randomUUID();
  await db.insert(agentExecutionBriefs).values({
    id: continuistaBriefId,
    stableKey: 'continuista-specialist',
    version: 1,
    externalAgentConnectionId: continuistaConnId,
    roleSummary: 'Especialista en Continuidad y Coherencia Lógica',
    responsibilitiesJson: [
      'Identificar inconsistencias lógicas en el tiempo y espacio',
      'Verificar coherencia de los props y el vestuario mencionados',
      'Alertar sobre agujeros de guion o resoluciones deus ex machina'
    ],
    prohibitionsJson: [
      'No escribir la versión narrativa final',
      'No modificar el canon',
      'No juzgar la calidad artística ni las emociones de los personajes'
    ],
    outputContract: 'specialist-perspective',
    outputContractVersion: '1',
    status: 'active',
    createdBy: randomUUID(),
  });

  // 7. Assign CONTINUISTA
  const continuistaAssignmentId = randomUUID();
  await db.insert(projectAgentAssignments).values({
    id: continuistaAssignmentId,
    projectId,
    externalAgentConnectionId: continuistaConnId,
    executionRole: 'specialist',
    executionBriefId: continuistaBriefId,
    outputContract: 'specialist-perspective',
    required: true,
  });

  console.log(`BARTIS Assignment ID: ${bartisAssignmentId}`);
  console.log(`CONTINUISTA Assignment ID: ${continuistaAssignmentId}`);
  console.log(`Project ID: ${projectId}`);
}

seed().catch(console.error).then(() => process.exit(0));
