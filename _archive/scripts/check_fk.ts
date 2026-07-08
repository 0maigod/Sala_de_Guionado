import { db } from './src/db';
import { projects } from './src/db/schema';
async function run() {
  const p = await db.select().from(projects);
  console.log("PROJECTS:", p.map(x => x.id));
  process.exit(0);
}
run();
