import { db } from './src/db';
import { perspectiveSessions } from './src/db/schema/agents';
async function run() {
  try {
    await db.insert(perspectiveSessions).values({
      id: 'aa312185-a458-4a9a-8290-86e30d330fa5',
      projectId: '00000000-0000-0000-0000-000000000002',
      baseRevisionId: '00000000-0000-0000-0000-000000000003',
      workflowRunId: 'wr-1783027789289',
      requestText: 'Quiero reescribir la escena del truco de magia. En lugar de usar un serrucho, Ramiro intenta usar una caja de espadas, pero Quique lo interrumpe y le da dinero a los niños para salvar la situación.',
      expectedSpecialistCount: 0,
      status: 'running',
    });
    console.log("Success");
  } catch (e: any) {
    console.log("Error details:", e.message, e.code, e.detail, e.constraint);
  }
  process.exit(0);
}
run();
