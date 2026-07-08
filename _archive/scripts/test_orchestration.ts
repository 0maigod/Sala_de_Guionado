
import { db } from './src/db';
import { projects, revisions } from './src/db/schema/core';
import { users } from './src/db/schema/auth';
import { externalAgentConnections, projectAgentAssignments, agentExecutionBriefs } from './src/db/schema/agents';
import { RunIsolatedSpecialistsUseCase } from './src/modules/ai/application/RunIsolatedSpecialistsUseCase';
import { randomUUID } from 'crypto';

async function setupAndTest() {
  console.log('--- Setting up DB for Test ---');
  
  // 1. Create User
  const userId = randomUUID();
  await db.insert(users).values({
    id: userId,
    email: `test-${randomUUID()}@sala.local`,
    name: 'Test User'
  });

  // 2. Create Project
  const projectId = randomUUID();
  await db.insert(projects).values({
    id: projectId,
    name: 'Orchestration Test Project',
  });

  // 3. Create initial revision
  const baseRevisionId = randomUUID();
  await db.insert(revisions).values({
    id: baseRevisionId,
    projectId,
    revisionNumber: 1,
    authorId: userId,
    reason: 'Initial setup'
  });

  // Update project current revision
  await db.update(projects).set({ currentRevisionId: baseRevisionId }).where({ id: projectId } as any);

  // 4. Link BARTIS
  const bartisRec = await db.query.externalAgentConnections.findFirst({
    where: (c, { eq }) => eq(c.externalAgentId, 'bartis')
  });
  if (!bartisRec) throw new Error("BARTIS not found in sync catalog!");
  const bartisConnId = bartisRec.id;

  let bartisBriefId = randomUUID();
  const existingBartisBrief = await db.query.agentExecutionBriefs.findFirst({
    where: (b, { eq, and }) => and(eq(b.stableKey, 'bartis-specialist'), eq(b.version, 1))
  });
  
  if (existingBartisBrief) {
    bartisBriefId = existingBartisBrief.id;
  } else {
    await db.insert(agentExecutionBriefs).values({
      id: bartisBriefId,
      stableKey: 'bartis-specialist',
      version: 1,
      externalAgentConnectionId: bartisConnId,
      roleSummary: 'Dramaturgo especialista de la sala',
      responsibilitiesJson: [
        'Analizar conflicto',
        'Evaluar progresión y estructura dramática'
      ],
      prohibitionsJson: [
        'No escribir la versión narrativa final'
      ],
      outputContract: 'specialist-perspective',
      outputContractVersion: '1',
      status: 'active',
      createdBy: userId,
    });
  }

  await db.insert(projectAgentAssignments).values({
    id: randomUUID(),
    projectId,
    externalAgentConnectionId: bartisConnId,
    executionRole: 'specialist',
    executionBriefId: bartisBriefId,
    outputContract: 'specialist-perspective',
    required: true,
    displayOrder: 1,
    enabled: true,
  });

  // 5. Link CONTI
  const contiRec = await db.query.externalAgentConnections.findFirst({
    where: (c, { eq }) => eq(c.externalAgentId, 'conti')
  });
  if (!contiRec) throw new Error("CONTI not found in sync catalog!");
  const continuistaConnId = contiRec.id;

  let continuistaBriefId = randomUUID();
  const existingContiBrief = await db.query.agentExecutionBriefs.findFirst({
    where: (b, { eq, and }) => and(eq(b.stableKey, 'continuista-specialist'), eq(b.version, 1))
  });

  if (existingContiBrief) {
    continuistaBriefId = existingContiBrief.id;
  } else {
    await db.insert(agentExecutionBriefs).values({
      id: continuistaBriefId,
      stableKey: 'continuista-specialist',
      version: 1,
      externalAgentConnectionId: continuistaConnId,
      roleSummary: 'Especialista en Continuidad y Coherencia Lógica',
      responsibilitiesJson: [
        'Identificar inconsistencias lógicas en el tiempo y espacio',
        'Verificar coherencia de los props y el vestuario'
      ],
      prohibitionsJson: [
        'No escribir la versión narrativa final'
      ],
      outputContract: 'specialist-perspective',
      outputContractVersion: '1',
      status: 'active',
      createdBy: userId,
    });
  }

  await db.insert(projectAgentAssignments).values({
    id: randomUUID(),
    projectId,
    externalAgentConnectionId: continuistaConnId,
    executionRole: 'specialist',
    executionBriefId: continuistaBriefId,
    outputContract: 'specialist-perspective',
    required: true,
    displayOrder: 2,
    enabled: true,
  });

  console.log('--- DB Setup Complete ---');
  console.log(`Project ID: ${projectId}`);
  console.log(`Base Revision ID: ${baseRevisionId}`);

  console.log('\n--- Starting Orchestration Test ---');

  const requestText = `En una historia ambientada en 1985, Juan descubre en ESC-004 que su hermano
lo traicionó después de recibir un mensaje por WhatsApp y es rescatado por un
helicóptero que intenta aterrizar en un callejón muy estrecho. Analicen el impacto.`;

  const useCase = new RunIsolatedSpecialistsUseCase();
  const perspectiveSessionId = randomUUID();

  try {
    const result = await useCase.execute({
      perspectiveSessionId,
      projectId,
      baseRevisionId,
      requestText,
      userId,
    });

    console.log('\n--- Test Result ---');
    console.log('Session Status:', result?.sessionStatus);
    console.log('\nMechanical Bundle:', JSON.stringify(result?.bundle, null, 2));

  } catch (error) {
    console.error('Test failed:', error);
  }
}

setupAndTest().catch(console.error).then(() => process.exit(0));
