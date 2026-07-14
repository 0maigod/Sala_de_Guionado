import postgres from 'postgres';
import { db } from '../src/db';
import { sql } from 'drizzle-orm';

const connectionString = process.env.DATABASE_URL || 'postgresql://sala_user:sala_password@localhost:5432/postgres';
const client = postgres(connectionString);

async function main() {
  try {
    console.log('Dropping and creating test_new_db...');
    await client`DROP DATABASE IF EXISTS test_new_db;`;
    await client`CREATE DATABASE test_new_db;`;
    console.log('test_new_db created successfully.');

    // We need to create the uuid_generate_v7 function in the new db
    const testDbClient = postgres('postgresql://sala_user:sala_password@localhost:5432/test_new_db');
    await testDbClient`
      CREATE OR REPLACE FUNCTION uuid_generate_v7()
      RETURNS uuid
      AS $$
      BEGIN
        RETURN gen_random_uuid();
      END;
      $$ LANGUAGE plpgsql;
    `;
    await testDbClient.end();
  } catch (error) {
    console.error('Error creating database:', error);
  } finally {
    await client.end();
  }
}
main();
