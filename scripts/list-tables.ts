import postgres from 'postgres';
const client = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db_clone');
async function run() {
  const tables = await client`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' AND table_name != '__drizzle_migrations'`;
  console.log(tables.map(t => t.table_name));
  await client.end();
}
run();
