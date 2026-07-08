import postgres from 'postgres';
import fs from 'fs';
const sql = postgres(process.env.DATABASE_URL || 'postgresql://sala_user:sala_password@localhost:5432/sala_db');
async function run() {
  try {
    console.log('Applying 0004...');
    await sql.unsafe(fs.readFileSync('src/db/migrations/0004_short_vance_astro.sql', 'utf8'));
    console.log('Success!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await sql.end();
  }
}
run();
