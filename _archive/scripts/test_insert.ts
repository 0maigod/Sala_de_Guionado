import { db } from './src/db';
import { chatThreads } from './src/db/schema';
async function run() {
  try {
    await db.insert(chatThreads).values({
      projectId: '00000000-0000-0000-0000-000000000002',
      userId: '1cb3e278-4b42-4987-a318-2bbfb013509d',
    });
    console.log("Success");
  } catch (e: any) {
    console.log("Error details:", e.message, e.code, e.detail, e.constraint);
  }
  process.exit(0);
}
run();
