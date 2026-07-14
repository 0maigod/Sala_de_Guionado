import { describe, it, expect, beforeAll } from 'vitest';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { eq, desc } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { CreateProjectUseCase } from '../modules/core/application/CreateProjectUseCase';
import { CreateCharacterUseCase } from '../modules/narrative/application/CreateCharacterUseCase';
import { CreateSceneUseCase } from '../modules/narrative/application/CreateSceneUseCase';

const connectionString = 'postgresql://test_user:test_password@localhost:5433/test_db';
// Disable prefetch for transactions
const client = postgres(connectionString, { prepare: false });
const testDb = drizzle(client, { schema });

describe('Phase 2 Robustness Check', () => {
  let mainUserId: string;
  let otherUserId: string;
  let projectId: string;
  let initialRevisionId: string;

  beforeAll(async () => {
    // Bootstrap: Ensure db is clean (optional, but we will just create unique users)
    const [u1] = await testDb.insert(schema.users).values({ email: `main_${Date.now()}@test.com` }).returning();
    const [u2] = await testDb.insert(schema.users).values({ email: `other_${Date.now()}@test.com` }).returning();
    mainUserId = u1.id;
    otherUserId = u2.id;
  });

  it('1. Transactional creation of project (Project + Member + Counter + Revision + Audit)', async () => {
    const createProject = new CreateProjectUseCase();
    const res = await createProject.execute({ name: 'Robustness Project', authorId: mainUserId });
    
    expect(res.project.id).toBeDefined();
    expect(res.revision.id).toBeDefined();
    expect(res.project.currentRevisionId).toBe(res.revision.id);
    
    projectId = res.project.id;
    initialRevisionId = res.revision.id;

    // Verify counter
    const [counter] = await testDb.select().from(schema.projectCounters).where(eq(schema.projectCounters.projectId, projectId));
    expect(counter.revisionCounter).toBe(1);
    expect(counter.sceneCounter).toBe(0);

    // Verify member
    const [member] = await testDb.select().from(schema.projectMembers).where(eq(schema.projectMembers.projectId, projectId));
    expect(member.userId).toBe(mainUserId);
    expect(member.role).toBe('owner');
  });

  it('2. Authorization: Should reject character creation by non-member', async () => {
    const createChar = new CreateCharacterUseCase();
    await expect(
      createChar.execute({
        projectId,
        authorId: otherUserId, // not a member
        name: 'Hacker',
        role: 'Villain',
        initialFacts: [],
        clientActionId: randomUUID()
      })
    ).rejects.toThrow('Unauthorized: Author is not a project member');
  });

  it('3. Induced Rollback & No Orphans: Should leave no orphan facts if version fails', async () => {
    const createChar = new CreateCharacterUseCase();
    
    try {
      // We pass a bad param to cause a DB constraint failure (e.g. null name which is not allowed by DB, but typescript allows it if we cast)
      await createChar.execute({
        projectId,
        authorId: mainUserId,
        name: null as unknown as string, // Will throw NOT NULL violation
        role: 'Protagonist',
        initialFacts: ['Fact 1'],
        clientActionId: randomUUID()
      });
      expect.fail('Should have thrown DB constraint error');
    } catch (e) {
      expect(String(e)).toContain('insert into "character_versions"');
    }

    // Verify no orphan facts or revisions were created for this failed transaction
    // The previous revision counter was 1. It should still be 1 because the transaction rolled back.
    // Wait, sequences might advance, but we manage counters manually in table, so it rolls back!
    const [counter] = await testDb.select().from(schema.projectCounters).where(eq(schema.projectCounters.projectId, projectId));
    expect(counter.revisionCounter).toBe(1);

    // Check no orphan facts in the DB
    const facts = await testDb.select().from(schema.characterFactVersions).where(eq(schema.characterFactVersions.factText, 'Fact 1'));
    expect(facts.length).toBe(0);
  });

  it('4. OCC: Should detect obsolete base revision', async () => {
    const createChar = new CreateCharacterUseCase();
    await expect(
      createChar.execute({
        projectId,
        authorId: mainUserId,
        expectedBaseRevisionId: '00000000-0000-0000-0000-000000000000', // Fake obsolete base
        name: 'Valid Char',
        role: 'Hero',
        initialFacts: [],
        clientActionId: randomUUID()
      })
    ).rejects.toThrow('ObsoleteBaseRevisionError');
  });

  it('5. Concurrency: Two simultaneous writes should be isolated and monotonically increase revision', async () => {
    const createChar = new CreateCharacterUseCase();
    
    const promise1 = createChar.execute({
      projectId,
      authorId: mainUserId,
      name: 'Char A',
      role: 'Support',
      initialFacts: [],
      clientActionId: randomUUID()
    });

    const promise2 = createChar.execute({
      projectId,
      authorId: mainUserId,
      name: 'Char B',
      role: 'Support',
      initialFacts: [],
      clientActionId: randomUUID()
    });

    const results = await Promise.allSettled([promise1, promise2]);
    // Depending on isolation level, one might fail with serialization error, or both succeed serially because of the UPDATE lock on project_counters.
    // Because we do `UPDATE project_counters SET revision_counter = revision_counter + 1 RETURNING`, PostgreSQL locks the row.
    // The second transaction will wait for the first to finish, then proceed. 
    // Thus both should succeed and get consecutive revision numbers!

    const successful = results.filter(r => r.status === 'fulfilled');
    expect(successful.length).toBe(2);

    const [counter] = await testDb.select().from(schema.projectCounters).where(eq(schema.projectCounters.projectId, projectId));
    expect(counter.revisionCounter).toBe(3); // Initial was 1, plus 2 chars = 3
  });

  it('6. Reading current state & Reconstructing historical state', async () => {
    // Current project revision
    const [project] = await testDb.select().from(schema.projects).where(eq(schema.projects.id, projectId));
    
    // We can reconstruct historical state by getting the revision tree
    const allRevisions = await testDb.select().from(schema.revisions)
      .where(eq(schema.revisions.projectId, projectId))
      .orderBy(desc(schema.revisions.revisionNumber));
    
    expect(allRevisions.length).toBe(3);
    
    // First revision is project creation
    const rev1 = allRevisions.find(r => r.revisionNumber === 1);
    expect(rev1?.reason).toBe('Initial project creation');

    // Restoration viability: If we want to restore rev1, we just create a new revision (REV-004) copying the state of REV-001.
    // Since history is append-only, the data of REV-001 is intact.
    const createScene = new CreateSceneUseCase();
    const sceneRes = await createScene.execute({
      projectId,
      authorId: mainUserId,
      heading: 'INT. COFFEE SHOP - DAY',
      position: 1
    });

    expect(sceneRes.scene.sceneCode).toBe('ESC-001');
    expect(sceneRes.revision.revisionNumber).toBe(4);
  });
});
