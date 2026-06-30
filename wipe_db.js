const postgres = require('postgres');
async function run() {
  const sql = postgres('postgresql://test_user:test_password@localhost:5433/test_db');
  await sql`DROP SCHEMA public CASCADE`;
  await sql`CREATE SCHEMA public`;
  
  await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`;
  await sql`
    CREATE OR REPLACE FUNCTION uuid_generate_v7()
    RETURNS uuid
    AS $$
    DECLARE
      unix_ts_ms bytea;
      uuid_bytes bytea;
    BEGIN
      unix_ts_ms = substring(int8send(floor(extract(epoch from clock_timestamp()) * 1000)::bigint) from 3);
      uuid_bytes = unix_ts_ms || gen_random_bytes(10);
      uuid_bytes = set_byte(uuid_bytes, 6, (btrim(get_byte(uuid_bytes, 6)::text)::integer & 15 | 112)::integer);
      uuid_bytes = set_byte(uuid_bytes, 8, (btrim(get_byte(uuid_bytes, 8)::text)::integer & 63 | 128)::integer);
      RETURN encode(uuid_bytes, 'hex')::uuid;
    END
    $$ LANGUAGE plpgsql VOLATILE;
  `;
  
  // also add append-only trigger function since push doesn't add triggers!
  await sql`
    CREATE OR REPLACE FUNCTION prevent_update_revisions() RETURNS trigger AS $$
    BEGIN
      RAISE EXCEPTION 'Updates are not allowed on historical tables.';
    END;
    $$ LANGUAGE plpgsql;
  `;

  console.log('Test DB wiped and functions created');
  await sql.end();

  console.log('Applying all migrations to test_db...');
  const { execSync } = require('child_process');
  execSync('DATABASE_URL=postgresql://test_user:test_password@localhost:5433/test_db node run_all_migrations.mjs', { stdio: 'inherit' });

  await sql`
    DROP TRIGGER IF EXISTS no_update_revisions ON revisions;
    CREATE TRIGGER no_update_revisions BEFORE UPDATE ON revisions FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();
  `;
}
run().catch(console.error);
