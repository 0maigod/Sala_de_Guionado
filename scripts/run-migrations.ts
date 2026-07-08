import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

const dbUrl = process.env.DATABASE_URL || 'postgresql://sala_user:sala_password@localhost:5432/sala_db';
const sql = postgres(dbUrl);

async function main() {
  console.log('Running raw migration 0013...');
  
  try {
    const migrationSql = fs.readFileSync(path.join(process.cwd(), 'src/db/migrations/0013_smiling_mandroid.sql'), 'utf-8');
    const statements = migrationSql.split('--> statement-breakpoint');
    
    for (const stmt of statements) {
      const cleanStmt = stmt.trim();
      if (cleanStmt) {
        console.log('Executing:', cleanStmt.substring(0, 50) + '...');
        await sql.unsafe(cleanStmt);
      }
    }
    console.log('Raw migration complete!');
  } catch (e) {
    console.error('Migration error:', e);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
