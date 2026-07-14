import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

const client = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db_clone');

async function sync() {
  await client`CREATE SCHEMA IF NOT EXISTS drizzle`;
  await client`
    CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
      id SERIAL PRIMARY KEY,
      hash TEXT NOT NULL,
      created_at BIGINT
    )
  `;

  const journal = JSON.parse(fs.readFileSync('src/db/migrations/meta/_journal.json', 'utf8'));
  for (const entry of journal.entries) {
    if (entry.tag === '0018_closed_blockbuster') continue;
    
    // Check if hash exists in db
    const res = await client`SELECT * FROM drizzle.__drizzle_migrations WHERE hash = ${entry.tag}`; // wait, Drizzle stores the tag or the hash? 
    // Wait, Drizzle stores the hash of the migration. Drizzle stores the SHA256 of the migration text!
  }
}
sync();
