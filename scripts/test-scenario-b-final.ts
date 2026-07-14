import { execSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';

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

async function run() {
  console.log('--- Executing FINAL Scenario B ---');
  
  // 1. pg_dump via docker
  console.log('1. Creando snapshot via pg_dump...');
  execute('docker exec sala-guionistas-db-1 pg_dump -U sala_user sala_db > sala-db-snapshot.dump');
  
  // 2. Hash SHA-256
  console.log('2. Calculando SHA-256 del dump...');
  const fileBuffer = fs.readFileSync('sala-db-snapshot.dump');
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  const dumpHash = hashSum.digest('hex');
  const sizeBytes = fs.statSync('sala-db-snapshot.dump').size;
  console.log(`   SHA-256: ${dumpHash}`);
  console.log(`   Size: ${sizeBytes} bytes`);

  // 3. Restore to clone
  console.log('3. Restaurando en sala_db_clone...');
  execute('docker exec sala-guionistas-db-1 psql -U sala_user -d postgres -c "DROP DATABASE IF EXISTS sala_db_clone"');
  execute('docker exec sala-guionistas-db-1 psql -U sala_user -d postgres -c "CREATE DATABASE sala_db_clone"');
  execute('cat sala-db-snapshot.dump | docker exec -i sala-guionistas-db-1 psql -U sala_user -d sala_db_clone');
  console.log('   Restauración completada.');

  // 4. Run preflight
  console.log('4. Ejecutando migraciones (Validación + Creación)...');
  execute('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/sala_db_clone" npx tsx scripts/run-migrations.ts');
  
  // 5. Backfill 1
  console.log('5. Ejecutando primer backfill...');
  execute('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/sala_db_clone" DUMP_HASH="' + dumpHash + '" DUMP_SIZE="' + sizeBytes + '" npx tsx scripts/migrate-character-facts-to-statements.ts');

  // 6. Backfill 2 (idempotency)
  console.log('6. Ejecutando segundo backfill (idempotencia)...');
  execute('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/sala_db_clone" DUMP_HASH="' + dumpHash + '" DUMP_SIZE="' + sizeBytes + '" npx tsx scripts/migrate-character-facts-to-statements.ts');

  // 7. Postflight
  console.log('7. Ejecutando postflight...');
  execute('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/sala_db_clone" npx tsx scripts/postflight-pr4a.ts');
  
  // 8. E2E Concurrency Test
  console.log('8. Ejecutando pruebas de concurrencia e idempotencia E2E...');
  execute('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/sala_db_clone" npm run test src/tests/integration/triggers.test.ts');
  
  console.log('✅ Escenario B finalizado con éxito.');
}

run().catch(console.error);
