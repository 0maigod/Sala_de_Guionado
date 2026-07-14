import postgres from 'postgres';
const client = postgres('postgresql://sala_user:sala_password@localhost:5432/postgres');
async function prep() {
  await client`DROP DATABASE IF EXISTS test_hash_db`;
  await client`CREATE DATABASE test_hash_db`;
  
  const hashDb = postgres('postgresql://sala_user:sala_password@localhost:5432/test_hash_db');
  await hashDb`
    CREATE OR REPLACE FUNCTION uuid_generate_v7() RETURNS uuid AS $$
    BEGIN RETURN gen_random_uuid(); END;
    $$ LANGUAGE plpgsql;
  `;
  await hashDb.end();
  await client.end();
}
prep();
