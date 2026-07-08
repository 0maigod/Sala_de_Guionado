import { db } from './src/db';
import { sql } from 'drizzle-orm';
async function run() {
  await db.execute(sql`TRUNCATE TABLE chat_messages CASCADE;`);
  await db.execute(sql`TRUNCATE TABLE exploration_answer_versions CASCADE;`);
  await db.execute(sql`TRUNCATE TABLE exploration_answers CASCADE;`);
  await db.execute(sql`TRUNCATE TABLE agent_runs CASCADE;`);
  console.log('Truncated');
}
run();
