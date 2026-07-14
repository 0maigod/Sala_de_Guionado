import { execSync } from 'child_process';
import { db } from '../src/db';
import { sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { characters, characterFacts } from '../src/db/schema';
import fs from 'fs';
import path from 'path';

async function runScenarioB() {
  console.log('--- Executing Scenario B: Snapshot Clone ---');
  const dbUrl = 'postgresql://sala_user:sala_password@localhost:5432/sala_db_clone';
  process.env.DATABASE_URL = dbUrl;
  
  // Create dependencies directly since this is just an ad-hoc test
  const postgres = require('postgres');
  const { drizzle } = require('drizzle-orm/postgres-js');
  const dbClient = drizzle(postgres(dbUrl));

  // Count projects and facts BEFORE migration
  const numProjectsRes = await dbClient.execute(sql`SELECT count(*) FROM projects`);
  const numFactsRes = await dbClient.execute(sql`SELECT count(*) FROM character_facts`);
  const numVersionsRes = await dbClient.execute(sql`SELECT count(*) FROM character_fact_versions`);
  
  console.log(`Snapshot info: Projects: ${numProjectsRes[0].count}, Facts: ${numFactsRes[0].count}, Versions: ${numVersionsRes[0].count}`);

  // 1. Run migrations
  console.log('1. Aplicando runner versionado...');
  execSync(`DATABASE_URL="${dbUrl}" npx tsx scripts/run-migrations.ts`, { stdio: 'inherit' });

  // 2. Ejecutar backfill 1
  console.log('2. Ejecutando primer backfill...');
  execSync(`DATABASE_URL="${dbUrl}" npx tsx scripts/migrate-character-facts-to-statements.ts`, { stdio: 'inherit' });

  // 3. Ejecutar backfill 2 (Idempotency)
  console.log('3. Ejecutando segundo backfill (comprobando idempotencia)...');
  execSync(`DATABASE_URL="${dbUrl}" npx tsx scripts/migrate-character-facts-to-statements.ts`, { stdio: 'inherit' });

  // 4. Postflight
  console.log('4. Ejecutando postflight...');
  execSync(`DATABASE_URL="${dbUrl}" npx tsx scripts/postflight-pr4a.ts`, { stdio: 'inherit' });

  // 5. Crear personaje
  console.log('5. Crear personaje y facts...');
  const { CreateCharacterUseCase } = require('../src/modules/narrative/application/CreateCharacterUseCase');
  const useCase = new CreateCharacterUseCase();
  
  // Need valid project and author to test creation
  let projRes = await dbClient.execute(sql`SELECT project_id, user_id FROM project_members LIMIT 1`);
  if (projRes.length === 0) {
    console.log('No projects found in snapshot! Creating a temporary one for testing...');
    const proj = randomUUID();
    const usr = randomUUID();
    await dbClient.execute(sql`INSERT INTO users (id, email) VALUES (${usr}, 'test@example.com')`);
    await dbClient.execute(sql`INSERT INTO projects (id, name) VALUES (${proj}, 'Scenario B Project')`);
    await dbClient.execute(sql`INSERT INTO project_members (project_id, user_id, role) VALUES (${proj}, ${usr}, 'writer')`);
    projRes = [{ project_id: proj, user_id: usr }];
  }
  const projectId = projRes[0].project_id;
  const userId = projRes[0].user_id;
  const actionId = randomUUID();

  console.log(`Usando projectId ${projectId} y userId ${userId}`);

  const factsCountBefore = await dbClient.execute(sql`SELECT count(*) FROM character_facts`);
  
  const result1 = await useCase.execute({
    projectId,
    authorId: userId,
    name: 'Trinity',
    role: 'Hacker',
    initialFacts: ['Follow the white rabbit'],
    clientActionId: actionId
  });

  console.log('✅ Personaje creado:', result1.characterId);

  // 6. Reintentar el mismo comando (Idempotency)
  console.log('6. Reintentando el mismo comando...');
  const result2 = await useCase.execute({
    projectId,
    authorId: userId,
    name: 'Trinity',
    role: 'Hacker',
    initialFacts: ['Follow the white rabbit'],
    clientActionId: actionId
  });

  if (result1.characterId !== result2.characterId) {
    throw new Error('Idempotency failed: generated a different character!');
  }
  console.log('✅ Idempotencia confirmada: mismo characterId retornado');

  // 7. Comprobar characterFacts sin nuevas filas
  const factsCountAfter = await dbClient.execute(sql`SELECT count(*) FROM character_facts`);
  if (factsCountBefore[0].count !== factsCountAfter[0].count) {
    throw new Error(`characterFacts received new writes! Before: ${factsCountBefore[0].count}, After: ${factsCountAfter[0].count}`);
  }
  console.log('✅ characterFacts NO recibió nuevas escrituras');

  console.log('--- Scenario B Completado Exitosamente ---');
  process.exit(0);
}

runScenarioB().catch(e => {
  console.error(e);
  process.exit(1);
});
