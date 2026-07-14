import { db } from '../src/db';
import { characterFacts, characterFactVersions, characters, revisions, users } from '../src/db/schema';
import { sql, eq, count, getTableColumns } from 'drizzle-orm';

async function preflight() {
  console.log('--- Preflight Checks ---');
  
  // 1. Facts without a valid character
  const orphanFacts = await db.select({ id: characterFacts.id }).from(characterFacts).leftJoin(characters, eq(characterFacts.characterId, characters.id)).where(sql`characters.id IS NULL`);
  console.log(`Orphan Facts: ${orphanFacts.length}`);

  // 2. Versions without identity
  const orphanVersions = await db.select({ id: characterFactVersions.id }).from(characterFactVersions).leftJoin(characterFacts, eq(characterFactVersions.factId, characterFacts.id)).where(sql`character_facts.id IS NULL`);
  console.log(`Orphan Versions: ${orphanVersions.length}`);

  // 3. Revisions that don't exist
  const badRevisions = await db.select({ id: characterFactVersions.id }).from(characterFactVersions).leftJoin(revisions, eq(characterFactVersions.revisionId, revisions.id)).where(sql`revisions.id IS NULL`);
  console.log(`Bad Revisions: ${badRevisions.length}`);

  // 4. Multiple versions of the same fact in the same revision
  const multiVersions = await db.select({
    factId: characterFactVersions.factId,
    revisionId: characterFactVersions.revisionId,
    count: count()
  }).from(characterFactVersions)
  .groupBy(characterFactVersions.factId, characterFactVersions.revisionId)
  .having(sql`count(*) > 1`);
  console.log(`Multiple versions per revision: ${multiVersions.length}`);

  if (multiVersions.length > 0) {
    console.error('ERROR: Policy required for multiple versions in the same revision!');
    process.exit(1);
  }

  console.log('Preflight complete.');
  process.exit(0);
}

preflight();
