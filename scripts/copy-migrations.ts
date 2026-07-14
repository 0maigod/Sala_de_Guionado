import postgres from 'postgres';
const clientSource = postgres('postgresql://sala_user:sala_password@localhost:5432/test_hash_db');
const clientTarget = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db_clone');

async function copy() {
  const migrations = await clientSource`SELECT * FROM drizzle.__drizzle_migrations WHERE id != (SELECT max(id) FROM drizzle.__drizzle_migrations)`;
  
  await clientTarget`CREATE SCHEMA IF NOT EXISTS drizzle`;
  await clientTarget`
    CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
      id SERIAL PRIMARY KEY,
      hash TEXT NOT NULL,
      created_at BIGINT
    )
  `;
  await clientTarget`TRUNCATE drizzle.__drizzle_migrations`;

  for (const row of migrations) {
    await clientTarget`INSERT INTO drizzle.__drizzle_migrations (id, hash, created_at) VALUES (${row.id}, ${row.hash}, ${row.created_at})`;
  }
  
  // Set sequence
  await clientTarget`SELECT setval('drizzle.__drizzle_migrations_id_seq', (SELECT max(id) FROM drizzle.__drizzle_migrations))`;
  
  console.log('Copied migrations successfully!');
  await clientSource.end();
  await clientTarget.end();
}
copy();
