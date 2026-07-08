import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL || 'postgresql://sala_user:sala_password@localhost:5432/sala_db');

async function run() {
  try {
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
    console.log('sala_db wiped');
  } catch (err) {
    console.error(err);
  } finally {
    await sql.end();
  }
}
run();
