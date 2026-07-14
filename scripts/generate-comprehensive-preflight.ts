import postgres from 'postgres';
import fs from 'fs';

const client = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db_clone');

async function generate() {
  const tablesResult = await client`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' AND table_name != '__drizzle_migrations' ORDER BY table_name`;
  const tables = tablesResult.map(r => r.table_name);

  let sql = `-- 0018_pr4a_schema_preflight.sql
-- Comprehensive Validation of legacy schema to ensure compatibility before adopting into journal.

DO $$
DECLARE
  v_col_count INT;
BEGIN
`;

  for (const table of tables) {
    const cols = await client`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = ${table}
      ORDER BY column_name;
    `;
    
    if (cols.length === 0) continue; 

    sql += `
  -- Validate table: ${table}
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = '${table}') THEN
`;

    for (const col of cols) {
      sql += `
    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = '${table}' AND column_name = '${col.column_name}' 
    AND data_type = '${col.data_type}' AND is_nullable = '${col.is_nullable}';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', '${table}', '${col.column_name}', '${col.data_type}', '${col.is_nullable}';
    END IF;
`;
    }
    
    sql += `  END IF;\n`;
  }
  
  sql += `END $$;\n`;
  
  fs.writeFileSync('src/db/migrations/0018_pr4a_schema_preflight.sql', sql);
  console.log(`Generated comprehensive preflight for ${tables.length} tables!`);
  await client.end();
}

generate().catch(console.error);
