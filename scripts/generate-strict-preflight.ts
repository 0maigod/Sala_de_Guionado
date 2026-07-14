import postgres from 'postgres';
import fs from 'fs';

const client = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db_clone');

const PR3_TABLES = [
  'narrative_direction_draft_field_versions',
  'narrative_direction_draft_fields',
  'narrative_direction_draft_sources',
  'narrative_direction_drafts',
  'narrative_direction_explorations',
  'narrative_direction_selection_events'
];

async function generate() {
  let sql = `-- 0018_pr4a_schema_preflight.sql
-- Validation of legacy PR 3 schema to ensure compatibility before adopting into journal.

DO $$
DECLARE
  v_col_count INT;
BEGIN
`;

  for (const table of PR3_TABLES) {
    const cols = await client`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = ${table}
      ORDER BY column_name;
    `;
    
    if (cols.length === 0) continue; // Skip if table doesn't exist in clone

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
  console.log('Generated strict preflight!');
  await client.end();
}

generate().catch(console.error);
