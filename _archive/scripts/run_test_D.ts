import { db } from './src/db';
import { projectAgentAssignments, externalAgentConnections, projects, revisions } from './src/db/schema';
import { RunAssignedSpecialistUseCase } from './src/modules/ai/application/RunAssignedSpecialistUseCase';
import fs from 'fs';
import { eq } from 'drizzle-orm';

async function main() {
  const brief = fs.readFileSync('execution_brief.md', 'utf-8');
  const input = brief + '\n\nGenerate your perspective strictly as a JSON object matching the SpecialistPerspectivePayloadSchema. Do not include markdown blocks like ```json. Just raw JSON text.';

  // Find or create project
  let [project] = await db.select().from(projects).limit(1);
  if (!project) {
    [project] = await db.insert(projects).values({ name: 'Pilot Project D' }).returning();
  }

  // Find or create revision
  let [revision] = await db.select().from(revisions).where(eq(revisions.projectId, project.id)).limit(1);
  if (!revision) {
    [revision] = await db.insert(revisions).values({ projectId: project.id, revisionNumber: 1, authorId: 'system', reason: 'init' }).returning();
  }
  
  let [connection] = await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.externalAgentId, 'bartis')).limit(1);
  if (!connection) {
    [connection] = await db.insert(externalAgentConnections).values({
      provider: 'openclaw',
      externalAgentId: 'bartis',
      displayNameSnapshot: 'BARTIS',
      status: 'available'
    }).returning();
  }

  let [assignment] = await db.select().from(projectAgentAssignments).where(eq(projectAgentAssignments.projectId, project.id)).limit(1);
  if (!assignment) {
    [assignment] = await db.insert(projectAgentAssignments).values({
      projectId: project.id,
      externalAgentConnectionId: connection.id,
      executionRole: 'specialist',
      outputContract: 'SpecialistPerspective'
    }).returning();
  }

  const usecase = new RunAssignedSpecialistUseCase();
  console.log('Running Test D via use case...');
  try {
    const result = await usecase.execute({
      assignmentId: assignment.id,
      projectId: project.id,
      baseRevisionId: revision.id,
      changeRequestId: '00000000-0000-0000-0000-000000000000',
      input
    });
    console.log('SUCCESS:', result);
  } catch (err) {
    console.error('FAILED:', err);
  }
  process.exit(0);
}

main().catch(console.error);
