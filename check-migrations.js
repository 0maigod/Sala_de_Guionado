const postgres = require('postgres');
const sql = postgres('postgresql://test_user:test_password@localhost:5433/test_db');

async function main() {
  const migrations = await sql`SELECT * FROM drizzle.__drizzle_migrations ORDER BY created_at DESC LIMIT 5`;
  console.log('Migrations:', migrations);
  
  process.exit(0);
}
main().catch(console.error);
