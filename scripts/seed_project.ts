import { db } from '../src/db';
import * as schema from '../src/db/schema';
import { eq, sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

// Reusable fixed IDs for deterministic execution
const USER_ID = '00000000-0000-0000-0000-000000000001';
const PROJECT_ID = '00000000-0000-0000-0000-000000000002';
const REVISION_ID = '00000000-0000-0000-0000-000000000003';

async function seed() {
  const args = process.argv.slice(2);
  const reset = args.includes('--reset');

  if (process.env.NODE_ENV === 'production') {
    console.error('ERROR: No se permite ejecutar el script semilla en producción.');
    process.exit(1);
  }

  console.log('Iniciando seed de demostración...');

  if (reset) {
    console.log('Modo --reset activo. Limpiando proyecto previo...');
    const projectThreads = await db.select({ id: schema.chatThreads.id }).from(schema.chatThreads).where(eq(schema.chatThreads.projectId, PROJECT_ID));
    for (const thread of projectThreads) {
        const messages = await db.select({ id: schema.chatMessages.id }).from(schema.chatMessages).where(eq(schema.chatMessages.threadId, thread.id));
        for (const msg of messages) {
           const turns = await db.select({ id: schema.chatTurns.id }).from(schema.chatTurns).where(eq(schema.chatTurns.messageId, msg.id));
           for (const turn of turns) {
               await db.delete(schema.chatArtifacts).where(eq(schema.chatArtifacts.turnId, turn.id));
               await db.delete(schema.chatTurns).where(eq(schema.chatTurns.id, turn.id));
           }
           await db.delete(schema.chatMessages).where(eq(schema.chatMessages.id, msg.id));
        }
    }
    await db.delete(schema.chatThreads).where(eq(schema.chatThreads.projectId, PROJECT_ID));

    await db.delete(schema.auditEvents).where(eq(schema.auditEvents.projectId, PROJECT_ID));
    await db.delete(schema.agentRuns).where(eq(schema.agentRuns.projectId, PROJECT_ID));
    await db.delete(schema.showrunnerRuns).where(eq(schema.showrunnerRuns.projectId, PROJECT_ID));
    
    // Impact tables
    const projectCRs = await db.select({ id: schema.changeRequests.id }).from(schema.changeRequests).where(eq(schema.changeRequests.projectId, PROJECT_ID));
    for (const cr of projectCRs) {
       const reports = await db.select({ id: schema.impactReports.id }).from(schema.impactReports).where(eq(schema.impactReports.changeRequestId, cr.id));
       for (const r of reports) {
          await db.delete(schema.impactItems).where(eq(schema.impactItems.reportId, r.id));
          await db.delete(schema.changeProposals).where(eq(schema.changeProposals.reportId, r.id));
       }
       await db.delete(schema.impactReports).where(eq(schema.impactReports.changeRequestId, cr.id));
    }
    await db.delete(schema.changeRequests).where(eq(schema.changeRequests.projectId, PROJECT_ID));
    
    await db.delete(schema.mechanicalPerspectiveBundles).where(eq(schema.mechanicalPerspectiveBundles.baseRevisionId, REVISION_ID));
    await db.delete(schema.specialistPerspectives).where(eq(schema.specialistPerspectives.baseRevisionId, REVISION_ID));
    await db.delete(schema.perspectiveSessions).where(eq(schema.perspectiveSessions.baseRevisionId, REVISION_ID));
    await db.delete(schema.sceneVersions).where(eq(schema.sceneVersions.revisionId, REVISION_ID));
    await db.delete(schema.characterVersions).where(eq(schema.characterVersions.revisionId, REVISION_ID));
    await db.delete(schema.scenes).where(eq(schema.scenes.projectId, PROJECT_ID));
    await db.delete(schema.characters).where(eq(schema.characters.projectId, PROJECT_ID));
    await db.delete(schema.revisions).where(eq(schema.revisions.projectId, PROJECT_ID));
    await db.delete(schema.projectAgentAssignments).where(eq(schema.projectAgentAssignments.projectId, PROJECT_ID));
    
    // Delete global agents just in case for a clean reset
    await db.delete(schema.agentExecutionBriefs).where(sql`not exists (select 1 from project_agent_assignments where execution_brief_id = agent_execution_briefs.id)`);
    await db.delete(schema.externalAgentConnections).where(sql`not exists (select 1 from project_agent_assignments where external_agent_connection_id = external_agent_connections.id)`);
    
    await db.delete(schema.projectMembers).where(eq(schema.projectMembers.projectId, PROJECT_ID));
    await db.delete(schema.projectCounters).where(eq(schema.projectCounters.projectId, PROJECT_ID));
    await db.delete(schema.projects).where(eq(schema.projects.id, PROJECT_ID));
    console.log('Proyecto anterior eliminado.');
  } else {
    // Check if exists
    const [existing] = await db.select().from(schema.projects).where(eq(schema.projects.id, PROJECT_ID));
    if (existing) {
      console.log('El proyecto ya existe. Usa "npm run seed:demo:reset" para recrearlo.');
      console.log(`URL sugerida: /projects/${PROJECT_ID}/chat`);
      process.exit(0);
    }
  }

  // 1. Crear usuario si no existe
  let [user] = await db.select().from(schema.users).where(eq(schema.users.id, USER_ID));
  if (!user) {
    [user] = await db.insert(schema.users).values({
      id: USER_ID,
      email: 'demo@salaguionistas.com'
    }).returning();
  }

  // 2. Crear proyecto
  const [project] = await db.insert(schema.projects).values({
    id: PROJECT_ID,
    name: 'Writers Room Demo',
  }).returning();

  // 3. Project counter & member
  await db.insert(schema.projectCounters).values({
    projectId: project.id,
    revisionCounter: 1,
    sceneCounter: 3
  });

  await db.insert(schema.projectMembers).values({
    projectId: project.id,
    userId: user.id,
    role: 'owner',
  });

  // 4. Crear revisión 1
  await db.insert(schema.revisions).values({
    id: REVISION_ID,
    projectId: project.id,
    revisionNumber: 1,
    authorId: user.id,
    reason: 'Initial demo seed',
  });

  await db.update(schema.projects)
    .set({ currentRevisionId: REVISION_ID })
    .where(eq(schema.projects.id, project.id));

  // 5. Poblar personajes
  const char1Id = randomUUID();
  const char2Id = randomUUID();
  const char3Id = randomUUID();

  await db.insert(schema.characters).values([
    { id: char1Id, projectId: project.id },
    { id: char2Id, projectId: project.id },
    { id: char3Id, projectId: project.id },
  ]);

  await db.insert(schema.characterVersions).values([
    { characterId: char1Id, revisionId: REVISION_ID, name: 'Martín', role: 'protagonist', description: 'Atormentado por el pasado, busca venganza.' },
    { characterId: char2Id, revisionId: REVISION_ID, name: 'Tomás', role: 'supporting', description: 'Hermano de Martín. En secreto trabaja para el antagonista.' },
    { characterId: char3Id, revisionId: REVISION_ID, name: 'Elena', role: 'antagonist', description: 'Líder del sindicato. Manipuladora y poderosa.' },
  ]);

  // 6. Escenas
  const sc1Id = randomUUID();
  const sc2Id = randomUUID();
  const sc3Id = randomUUID();
  const sc4Id = randomUUID();
  const sc5Id = randomUUID();

  await db.insert(schema.scenes).values([
    { id: sc1Id, projectId: project.id, sceneCode: 'SC-001' },
    { id: sc2Id, projectId: project.id, sceneCode: 'SC-002' },
    { id: sc3Id, projectId: project.id, sceneCode: 'SC-003' },
    { id: sc4Id, projectId: project.id, sceneCode: 'SC-004' },
    { id: sc5Id, projectId: project.id, sceneCode: 'SC-005' },
  ]);

  await db.insert(schema.sceneVersions).values([
    { sceneId: sc1Id, revisionId: REVISION_ID, position: 1, heading: 'INT. OFICINA DE MARTÍN - DÍA', summary: 'Martín jura encontrar al topo que arruinó la operación.' },
    { sceneId: sc2Id, revisionId: REVISION_ID, position: 2, heading: 'EXT. CALLEJÓN - NOCHE', summary: 'Tomás se reúne en secreto con Elena para cobrar su pago.' },
    { sceneId: sc3Id, revisionId: REVISION_ID, position: 3, heading: 'INT. DEPARTAMENTO DE MARTÍN - DÍA', summary: 'Martín abandona la habitación sin saber quién lo traicionó, pero presiente que es alguien cercano.' },
    { sceneId: sc4Id, revisionId: REVISION_ID, position: 4, heading: 'EXT. PUERTO - TARDE', summary: 'Martín se enfrenta a matones de Elena. Está en desventaja.' },
    { sceneId: sc5Id, revisionId: REVISION_ID, position: 5, heading: 'INT. BODEGA - NOCHE', summary: 'Confrontación final entre Martín y Elena. Tomás observa desde las sombras.' },
  ]);

  // 7. Agents (Connections, Briefs, Assignments)
  
  // Upsert connections
  const conns = await db.insert(schema.externalAgentConnections).values([
    { id: randomUUID(), provider: 'openclaw', externalAgentId: 'bartis', displayNameSnapshot: 'BARTIS', status: 'available' },
    { id: randomUUID(), provider: 'openclaw', externalAgentId: 'conti', displayNameSnapshot: 'CONTI', status: 'available' },
    { id: randomUUID(), provider: 'openclaw', externalAgentId: 'vonclo', displayNameSnapshot: 'VONCLO', status: 'available' }
  ]).onConflictDoUpdate({
    target: [schema.externalAgentConnections.provider, schema.externalAgentConnections.externalAgentId],
    set: { status: 'available' }
  }).returning();
  
  const connBId = conns.find(c => c.externalAgentId === 'bartis')!.id;
  const connCId = conns.find(c => c.externalAgentId === 'conti')!.id;
  const connVId = conns.find(c => c.externalAgentId === 'vonclo')!.id;

  const briefs = await db.insert(schema.agentExecutionBriefs).values([
    { id: randomUUID(), stableKey: 'narrative-architect', version: 1, externalAgentConnectionId: connBId, roleSummary: 'Narrative Architect', responsibilitiesJson: [], prohibitionsJson: [], outputContract: 'specialist-v1', outputContractVersion: '1.0', createdBy: user.id },
    { id: randomUUID(), stableKey: 'continuity-analyst', version: 1, externalAgentConnectionId: connCId, roleSummary: 'Continuity Analyst', responsibilitiesJson: [], prohibitionsJson: [], outputContract: 'specialist-v1', outputContractVersion: '1.0', createdBy: user.id },
    { id: randomUUID(), stableKey: 'showrunner', version: 1, externalAgentConnectionId: connVId, roleSummary: 'Showrunner', responsibilitiesJson: [], prohibitionsJson: [], outputContract: 'showrunner-v1', outputContractVersion: '1.0', createdBy: user.id }
  ]).onConflictDoUpdate({
    target: [schema.agentExecutionBriefs.stableKey, schema.agentExecutionBriefs.version],
    set: { 
        roleSummary: sql`EXCLUDED.role_summary`,
        responsibilitiesJson: sql`EXCLUDED.responsibilities_json`,
        prohibitionsJson: sql`EXCLUDED.prohibitions_json`
    }
  }).returning();

  const briefBId = briefs.find(b => b.stableKey === 'narrative-architect')!.id;
  const briefCId = briefs.find(b => b.stableKey === 'continuity-analyst')!.id;
  const briefVId = briefs.find(b => b.stableKey === 'showrunner')!.id;

  await db.insert(schema.projectAgentAssignments).values([
    { projectId: project.id, externalAgentConnectionId: connBId, executionRole: 'specialist', executionBriefId: briefBId, outputContract: 'specialist-v1', required: true, displayOrder: 1 },
    { projectId: project.id, externalAgentConnectionId: connCId, executionRole: 'specialist', executionBriefId: briefCId, outputContract: 'specialist-v1', required: true, displayOrder: 2 },
    { projectId: project.id, externalAgentConnectionId: connVId, executionRole: 'showrunner', executionBriefId: briefVId, outputContract: 'showrunner-v1', required: true, displayOrder: 3 }
  ]);

  console.log('✅ Proyecto semilla creado exitosamente.');
  console.log(`URL de Chat: http://localhost:3000/projects/${PROJECT_ID}/chat`);
  console.log('Intenta el siguiente prompt de demostración:');
  console.log('Quiero que el protagonista descubra en la escena 3 que su hermano fue quien entregó la información al antagonista. Analicen el impacto y propongan una reescritura.');
  process.exit(0);
}

seed().catch(err => {
  console.error('Error durante el seed:', err);
  process.exit(1);
});
