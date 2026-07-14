import postgres from 'postgres';
const client = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db');
async function run() {
  const tables = await client`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`;
  console.log(tables.map(t => t.table_name).filter(t => t.includes('narrative_statements')));
  await client.end();
}
run();
