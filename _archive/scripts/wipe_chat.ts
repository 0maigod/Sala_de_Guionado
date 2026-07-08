import { db } from './src/db';
import { sql } from 'drizzle-orm';

async function run() {
  await db.execute(sql`TRUNCATE TABLE chat_messages CASCADE`);
}
run().catch(console.error).then(() => process.exit(0));
