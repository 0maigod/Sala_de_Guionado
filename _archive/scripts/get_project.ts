import { db } from './src/db';
import { projectMembers } from './src/db/schema';
import { eq } from 'drizzle-orm';
async function run() {
  const members = await db.select().from(projectMembers).where(eq(projectMembers.projectId, '00000000-0000-0000-0000-000000000002'));
  console.log(members);
  process.exit(0);
}
run();
