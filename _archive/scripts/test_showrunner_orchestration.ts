process.env.NODE_ENV = 'test';
process.env.AI_EXECUTOR = 'mock';

import { db } from './src/db';
import { users, projects, revisions } from './src/db/schema';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs } from './src/db/schema/agents';
import { RunIsolatedSpecialistsUseCase } from './src/modules/ai/application/RunIsolatedSpecialistsUseCase';
import { RunShowrunnerUseCase } from './src/modules/ai/application/RunShowrunnerUseCase';
import { randomUUID } from 'crypto';

async function setupAndTest() {
  console.log('--- Setting up DB for Test ---');

  // 1. Create User
  const userId = randomUUID();
  await db.insert(users).values({
    id: userId,
    email: `test-showrunner-${randomUUID()}@sala.local`,
    name: 'Test User'
  });

  // 2. Create Project
  const projectId = randomUUID();
  await db.insert(projects).values({
    id: projectId,
    name: 'Showrunner Orchestration Test Project',
  });

  // 3. Create Base Revision
  const baseRevisionId = randomUUID();
  await db.insert(revisions).values({
    id: baseRevisionId,
    projectId,
    revisionNumber: 1,
    authorId: userId,
    reason: 'Initial Setup',
  });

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
      responsibilitiesJson: ['Analizar conflicto', 'Evaluar progresión y estructura dramática'],
      prohibitionsJson: ['No escribir la versión narrativa final'],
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
      responsibilitiesJson: ['Identificar inconsistencias lógicas en el tiempo y espacio'],
      prohibitionsJson: ['No escribir la versión narrativa final'],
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

  // 6. Link VONCLO (Showrunner)
  const voncloRec = await db.query.externalAgentConnections.findFirst({
    where: (c, { eq }) => eq(c.externalAgentId, 'vonclo')
  });
  if (!voncloRec) throw new Error("VONCLO not found in sync catalog!");
  const voncloConnId = voncloRec.id;

  let voncloBriefId = randomUUID();
  const existingVoncloBrief = await db.query.agentExecutionBriefs.findFirst({
    where: (b, { eq, and }) => and(eq(b.stableKey, 'vonclo-showrunner'), eq(b.version, 1))
  });

  if (existingVoncloBrief) {
    voncloBriefId = existingVoncloBrief.id;
  } else {
    await db.insert(agentExecutionBriefs).values({
      id: voncloBriefId,
      stableKey: 'vonclo-showrunner',
      version: 1,
      externalAgentConnectionId: voncloConnId,
      roleSummary: 'Showrunner editorial de la sala',
      responsibilitiesJson: ['Adoptar o rechazar perspectivas', 'Tomar una decisión editorial', 'Redactar el artefacto narrativo'],
      prohibitionsJson: ['No modificar canon', 'No ejecutar dry-run', 'No crear revisiones', 'No inventar UUID técnicos'],
      outputContract: 'showrunner-result',
      outputContractVersion: '1',
      status: 'active',
      createdBy: userId,
    });
  }

  await db.insert(projectAgentAssignments).values({
    id: randomUUID(),
    projectId,
    externalAgentConnectionId: voncloConnId,
    executionRole: 'showrunner',
    executionBriefId: voncloBriefId,
    outputContract: 'showrunner-result',
    required: true,
    displayOrder: 1,
    enabled: true,
  });

  console.log('--- DB Setup Complete ---');
  console.log(`Project ID: ${projectId}`);
  console.log(`Base Revision ID: ${baseRevisionId}\n`);

  // LISTEN TO EVENTS
  const { WorkflowEventPublisher } = await import('./src/modules/ai/application/WorkflowEventPublisher');
  const publisher = new WorkflowEventPublisher();

  const originalPublish = publisher.publish.bind(publisher);
  publisher.publish = async (event: any, persist?: boolean) => {
    console.log(JSON.stringify(event));
    return originalPublish(event, persist);
  };

  console.log('--- Starting Orchestration Test ---');

  const requestText = `En una historia ambientada en 1985, Juan descubre en ESC-004 que su hermano
lo traicionó después de recibir un mensaje por WhatsApp y es rescatado por un
helicóptero que intenta aterrizar en un callejón estrecho. Analicen el impacto
y propongan una reescritura.`;

  const specUseCase = new RunIsolatedSpecialistsUseCase();
  // monkey patch publisher in the usecase to see logs
  (specUseCase as any).publisher = publisher;

  const perspectiveSessionId = randomUUID();
  const workflowRunId = randomUUID(); // Used as changeRequestId for the MVP
  
  await db.insert(require('./src/db/schema').changeRequests).values({
    id: workflowRunId,
    projectId,
    authorId: userId,
    baseRevisionId,
    intentText: requestText,
    status: 'pending'
  });


  const specResult = await specUseCase.execute({
    perspectiveSessionId,
    projectId,
    baseRevisionId,
    requestText,
    workflowRunId,
    userId,
  });

  console.log('\n--- Specialists Result ---');
  console.log(`Session Status: ${specResult?.sessionStatus}`);
  
  if (specResult?.sessionStatus === 'completed') {
    console.log('\n--- Running Showrunner ---');
    const showrunnerUseCase = new RunShowrunnerUseCase();
    (showrunnerUseCase as any).publisher = publisher;

    const showrunnerResult = await showrunnerUseCase.execute({
      projectId,
      perspectiveSessionId,
      workflowRunId,
      userId,
    });

    console.log('\n--- Showrunner Output ---');
    console.log(JSON.stringify(showrunnerResult.validatedResult, null, 2));
    console.log(`\nGenerated Proposal ID: ${showrunnerResult.proposalId}`);
  }

}

setupAndTest().catch(err => {
  console.error(err);
  process.exit(1);
}).then(() => process.exit(0));
