import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';

async function run() {
  const connectionString = 'postgresql://test_user:test_password@localhost:5433/test_db';
  const sql = postgres(connectionString, { max: 1 });
  const db = drizzle(sql);
  
  await migrate(db, { migrationsFolder: 'src/db/migrations' });
  console.log('Migrations applied');
  process.exit(0);
}
run().catch(console.error);
