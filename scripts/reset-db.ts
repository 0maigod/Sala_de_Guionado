import postgres from 'postgres';
const sql = postgres('postgresql://test_user:test_password@localhost:5433/postgres');
async function run() {
  await sql`DROP DATABASE IF EXISTS test_db WITH (FORCE)`;
  await sql`CREATE DATABASE test_db`;
  await sql.end();
}
run();
