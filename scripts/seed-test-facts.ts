import { db } from '../src/db';
import { projects, users, characters, characterFacts, characterFactVersions, revisions } from '../src/db/schema';
import { randomUUID } from 'crypto';

async function seed() {
  const userId = randomUUID();
  await db.insert(users).values({ id: userId, email: `seed-${userId}@example.com` });

  const projectId = randomUUID();
  await db.insert(projects).values({ id: projectId, name: 'Seed Project' });

  const charId = randomUUID();
  await db.insert(characters).values({ id: charId, projectId });

  const factId = randomUUID();
  await db.insert(characterFacts).values({ id: factId, characterId: charId });

  const revisionId = randomUUID();
  await db.insert(revisions).values({ id: revisionId, projectId, authorId: userId, revisionNumber: 1, reason: 'seed' });

  await db.insert(characterFactVersions).values({
    id: randomUUID(),
    factId,
    revisionId,
    factText: 'Initial fact'
  });

  const revisionId2 = randomUUID();
  await db.insert(revisions).values({ id: revisionId2, projectId, authorId: userId, revisionNumber: 2, reason: 'seed2' });

  await db.insert(characterFactVersions).values({
    id: randomUUID(),
    factId,
    revisionId: revisionId2,
    factText: 'Updated fact'
  });

  console.log('Seeded successfully');
  process.exit(0);
}
seed();
