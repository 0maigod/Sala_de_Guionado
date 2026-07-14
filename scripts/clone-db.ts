import postgres from 'postgres';
const client = postgres('postgresql://sala_user:sala_password@localhost:5432/postgres');
async function clone() {
  console.log('Cloning sala_db to sala_db_clone...');
  try {
    // Terminate existing connections to sala_db to allow cloning
    await client`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'sala_db' AND pid <> pg_backend_pid();`;
    await client`DROP DATABASE IF EXISTS sala_db_clone;`;
    await client`CREATE DATABASE sala_db_clone WITH TEMPLATE sala_db;`;
    console.log('Clone complete!');
  } catch(e) {
    console.error(e);
  } finally {
    await client.end();
  }
}
clone();
