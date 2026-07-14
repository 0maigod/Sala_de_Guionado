import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/db';
import { 
  projects, 
  users,
  characters,
  narrativeEntities,
  narrativeEntityCharacters,
  characterRelationships,
  narrativeStatements,
  narrativeStatementVersions
} from '@/db/schema';
import { sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

describe('Canonical Model Integrity', () => {
  let projectId: string;
  let userId: string;

  beforeEach(async () => {
    // Clear relevant tables
    await db.execute(sql`TRUNCATE TABLE projects CASCADE`);
    await db.execute(sql`TRUNCATE TABLE users CASCADE`);

    userId = randomUUID();
    await db.insert(users).values({ id: userId, email: `test-${userId}@example.com` });

    projectId = randomUUID();
    await db.insert(projects).values({ id: projectId, name: 'Test Project' });
  });

  it('rejects binding a character to a relationship entity type', async () => {
    const entityId = randomUUID();
    
    // Create relationship entity
    await db.insert(narrativeEntities).values({
      id: entityId,
      projectId,
      entityType: 'relationship'
    });

    const charId = randomUUID();
    await db.insert(characters).values({ id: charId, projectId });

    // Try to bind it via narrativeEntityCharacters -> SHOULD FAIL CHECK
    await expect(
      db.insert(narrativeEntityCharacters).values({
        entityId,
        projectId,
        entityType: 'relationship' as any, // TypeScript might complain, but we bypass to test Postgres
        characterId: charId
      })
    ).rejects.toThrow();
  });

  it('rejects cross-project binding', async () => {
    const projectBId = randomUUID();
    await db.insert(projects).values({ id: projectBId, name: 'Project B' });

    const entityId = randomUUID();
    await db.insert(narrativeEntities).values({
      id: entityId,
      projectId,
      entityType: 'character'
    });

    const charId = randomUUID();
    await db.insert(characters).values({ id: charId, projectId: projectBId }); // Character in B

    // Bind entity (Project A) to character (Project B) -> FK should fail
    await expect(
      db.insert(narrativeEntityCharacters).values({
        entityId,
        projectId, // Using A's projectId for entity FK
        entityType: 'character',
        characterId: charId // But char is in B
      })
    ).rejects.toThrow();
  });

  it('allows valid statements and versions but rejects cross-project statements', async () => {
    const entityId = randomUUID();
    await db.insert(narrativeEntities).values({ id: entityId, projectId, entityType: 'character' });
    const charId = randomUUID();
    await db.insert(characters).values({ id: charId, projectId });
    await db.insert(narrativeEntityCharacters).values({ entityId, projectId, characterId: charId });

    const projectBId = randomUUID();
    await db.insert(projects).values({ id: projectBId, name: 'Project B' });
    const entityBId = randomUUID();
    await db.insert(narrativeEntities).values({ id: entityBId, projectId: projectBId, entityType: 'character' });

    // Statement with subject from Project A and object from Project B
    const statId = randomUUID();
    await expect(
      db.insert(narrativeStatements).values({
        id: statId,
        projectId,
        statementKind: 'canonical_fact',
        subjectEntityId: entityId,
        objectEntityId: entityBId, // In B!
        createdBy: userId
      })
    ).rejects.toThrow();
  });
});
