import { execSync } from 'child_process';
import { db } from '../src/db';
import { sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { characters, narrativeStatements } from '../src/db/schema';
import fs from 'fs';
import path from 'path';

async function runScenarioA() {
  console.log('--- Executing Scenario A: Base nueva ---');
  
  // 1. Run migrations
  console.log('1. Ejecutando migraciones en orden...');
  execSync('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/test_new_db" npx tsx scripts/run-migrations.ts', { stdio: 'inherit' });

  // 2. Check journal
  console.log('2. Comprobando journal...');
  const journalPath = path.join(process.cwd(), 'src/db/migrations/meta/_journal.json');
  const data = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
  const has0018 = data.entries.some((e: any) => e.tag === '0018_closed_blockbuster');
  if (has0018) {
    console.log('✅ Migración 0018 registrada en journal.');
  } else {
    throw new Error('❌ Migración 0018 NO está en el journal');
  }

  // 3. Postflight
  console.log('3. Ejecutando postflight...');
  execSync('DATABASE_URL="postgresql://sala_user:sala_password@localhost:5432/test_new_db" npx tsx scripts/postflight-pr4a.ts', { stdio: 'inherit' });

  // 4. Test Suite (omitted full test suite here as it runs globally, we just prove the db is working)
  console.log('4. Suite completa (saltada en este script, se ejecuta a nivel proyecto)');

  // 5. Crear personaje
  console.log('5. Crear personaje y facts (simulado con UseCase o directo)...');
  const { CreateCharacterUseCase } = require('../src/modules/narrative/application/CreateCharacterUseCase');
  const useCase = new CreateCharacterUseCase();
  const projectId = randomUUID();
  const userId = randomUUID();

  // Create dependencies directly since this is just an ad-hoc test
  const postgres = require('postgres');
  const { drizzle } = require('drizzle-orm/postgres-js');
  const dbClient = drizzle(postgres('postgresql://sala_user:sala_password@localhost:5432/test_new_db'));
  
  await dbClient.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, 'test@example.com')`);
  await dbClient.execute(sql`INSERT INTO projects (id, name) VALUES (${projectId}, 'Scenario A Project')`);
  await dbClient.execute(sql`INSERT INTO project_members (project_id, user_id, role) VALUES (${projectId}, ${userId}, 'writer')`);
  
  const result = await useCase.execute({
    projectId,
    authorId: userId,
    name: 'Neo',
    role: 'The One',
    initialFacts: ['He knows kung fu'],
    clientActionId: randomUUID()
  });

  console.log('✅ Personaje creado:', result.characterId);
  const statements = await dbClient.select().from(narrativeStatements).where(sql`project_id = ${projectId}`);
  console.log('✅ Statements canónicos creados:', statements.length);
  
  console.log('--- Scenario A Completado Exitosamente ---');
  process.exit(0);
}

runScenarioA().catch(e => {
  console.error(e);
  process.exit(1);
});
