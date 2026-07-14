import { db } from '../src/db';
import { sql } from 'drizzle-orm';

async function reset() {
  await db.execute(sql`DROP SCHEMA IF EXISTS public CASCADE;`);
  await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE;`);
  await db.execute(sql`CREATE SCHEMA public;`);
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
  await db.execute(sql`CREATE OR REPLACE FUNCTION uuid_generate_v7() RETURNS uuid AS $$ BEGIN RETURN gen_random_uuid(); END; $$ LANGUAGE plpgsql;`);
  console.log('Test DB reset');
  process.exit(0);
}
reset();
