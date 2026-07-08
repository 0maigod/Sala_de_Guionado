import { db } from './src/db/index';
import { sql } from 'drizzle-orm';
async function main() {
  await db.execute(sql`DROP SCHEMA public CASCADE;`);
  await db.execute(sql`CREATE SCHEMA public;`);
  console.log('Dropped schema');
  process.exit(0);
}
main();
