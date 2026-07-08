import { db } from './src/db';
import { sql } from 'drizzle-orm';
async function run() {
  await db.execute(sql`TRUNCATE TABLE chat_messages CASCADE;`);
  console.log('Truncated');
}
run();
