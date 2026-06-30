import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

const sql = postgres(process.env.DATABASE_URL || 'postgresql://sala_user:sala_password@localhost:5432/sala_db');

async function run() {
  try {
    const journalRaw = fs.readFileSync('src/db/migrations/meta/_journal.json', 'utf8');
    const journal = JSON.parse(journalRaw);
    
    for (const entry of journal.entries) {
      const fileName = `${entry.tag}.sql`;
      const filePath = path.join('src/db/migrations', fileName);
      if (fs.existsSync(filePath)) {
        console.log(`Applying ${fileName}...`);
        const content = fs.readFileSync(filePath, 'utf8');
        await sql.unsafe(content);
        console.log(`Successfully applied ${fileName}`);
      } else {
        console.error(`File not found: ${filePath}`);
      }
    }
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await sql.end();
  }
}
run();
