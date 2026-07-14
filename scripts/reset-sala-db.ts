import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

function execute(cmd: string) {
  try {
    return execSync(cmd, { encoding: 'utf-8', stdio: 'pipe' });
  } catch (err: any) {
    console.error(`Command failed: ${cmd}`);
    process.exit(1);
  }
}

async function main() {
  console.log('1. Recreating sala_db...');
  execute('docker exec sala-guionistas-db-1 psql -U sala_user -d postgres -c "DROP DATABASE IF EXISTS sala_db"');
  execute('docker exec sala-guionistas-db-1 psql -U sala_user -d postgres -c "CREATE DATABASE sala_db"');
  
  console.log('2. Applying archive migrations to simulate db:push...');
  const archivePath = path.join(process.cwd(), 'src/db/migrations/archive');
  const files = fs.readdirSync(archivePath).filter(f => f.endsWith('.sql')).sort();
  
  for (const file of files) {
    console.log(`   Applying ${file}...`);
    execute(`cat ${path.join(archivePath, file)} | docker exec -i sala-guionistas-db-1 psql -U sala_user -d sala_db`);
  }
  
  console.log('Done!');
}

main().catch(console.error);
