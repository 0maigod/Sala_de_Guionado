const postgres = require('postgres');
const sql = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db');

async function main() {
  const triggers = await sql`
    SELECT event_object_table, trigger_name
    FROM information_schema.triggers;
  `;
  console.log('Triggers:', triggers);
  
  const funcs = await sql`
    SELECT routine_name 
    FROM information_schema.routines 
    WHERE routine_name = 'prevent_immutable_modification';
  `;
  console.log('Funcs:', funcs);
  
  process.exit(0);
}
main().catch(console.error);
