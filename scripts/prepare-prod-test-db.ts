import { execSync } from 'child_process';
import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

function execute(cmd: string) {
  try {
    return execSync(cmd, { encoding: 'utf-8', stdio: 'pipe' });
  } catch (err: any) {
    console.error(`Command failed: ${cmd}`);
    console.error(err.stdout);
    console.error(err.stderr);
    process.exit(1);
  }
}

async function main() {
  console.log('1. Recreating test_prod_db...');
  execute('docker exec sala-guionistas-db_test-1 psql -U test_user -d postgres -c "DROP DATABASE IF EXISTS test_prod_db"');
  execute('docker exec sala-guionistas-db_test-1 psql -U test_user -d postgres -c "CREATE DATABASE test_prod_db"');
  
  console.log('2. Applying archive migrations to simulate db:push...');
  const archivePath = path.join(process.cwd(), 'src/db/migrations/archive');
  const files = fs.readdirSync(archivePath).filter(f => f.endsWith('.sql')).sort();
  
  for (const file of files) {
    console.log(`   Applying ${file}...`);
    execute(`cat ${path.join(archivePath, file)} | docker exec -i sala-guionistas-db_test-1 psql -U test_user -d test_prod_db`);
  }
  
  console.log('Done!');
}

main().catch(console.error);
