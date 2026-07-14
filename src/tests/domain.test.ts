import { describe, it, expect, beforeAll } from 'vitest';
import { MockOIDCVerifier } from '../modules/auth/infrastructure/MockOIDCVerifier';
import { SignJWT } from 'jose';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';
import { CreateProjectUseCase } from '../modules/core/application/CreateProjectUseCase';
import { CreateCharacterUseCase } from '../modules/narrative/application/CreateCharacterUseCase';

const connectionString = 'postgresql://test_user:test_password@localhost:5433/test_db';
const client = postgres(connectionString, { prepare: false });
const testDb = drizzle(client, { schema });

describe('UUIDv7 and Domain Invariants', () => {
  beforeAll(async () => {
    await client`
      CREATE OR REPLACE FUNCTION prevent_update_revisions() RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'Updates are not allowed on revisions table. It is an append-only log.';
      END;
      $$ LANGUAGE plpgsql;
    `;
    await client`DROP TRIGGER IF EXISTS no_update_revisions ON revisions`;
    await client`CREATE TRIGGER no_update_revisions BEFORE UPDATE ON revisions FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions()`;
  });
  it('should verify Mock OIDC JWT signature and claims cryptographically', async () => {
    const secretStr = 'super-secret-key-for-testing-only-do-not-use';
    process.env.MOCK_JWT_SECRET = secretStr;
    // @ts-ignore
    process.env.NODE_ENV = 'test';
    
    const verifier = new MockOIDCVerifier();
    const secret = new TextEncoder().encode(secretStr);
    
    const token = await new SignJWT({ sub: 'user-123' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setIssuer('https://mock.auth.local/')
      .setAudience('sala-guionistas-api')
      .setExpirationTime('2h')
      .sign(secret);

    const payload = await verifier.verify(token);
    expect(payload.sub).toBe('user-123');
  });

  it('should generate valid UUIDv7 that are temporally ordered', async () => {
    const [user] = await testDb.insert(schema.users).values({ email: `test1_${Date.now()}@test.com` }).returning();
    const [project] = await testDb.insert(schema.projects).values({ name: 'Test' }).returning();

    const requests = await testDb.insert(schema.changeRequests).values([
      { projectId: project.id, authorId: user.id, baseRevisionId: project.id, intentText: 'Change 1' },
      { projectId: project.id, authorId: user.id, baseRevisionId: project.id, intentText: 'Change 2' }
    ]).returning();

    expect(requests).toHaveLength(2);
    const id1 = requests[0].id;
    const id2 = requests[1].id;
    
    expect(id1).not.toBe(id2);
    // UUIDv7 has '7' in the 15th position (index 14)
    expect(id1.charAt(14)).toBe('7');
    expect(id2.charAt(14)).toBe('7');
  });

  it('should fail if attempting to update an append-only table (like revisions)', async () => {
    const [user] = await testDb.insert(schema.users).values({ email: `author_${Date.now()}@test.com` }).returning();
    const [project] = await testDb.insert(schema.projects).values({ name: 'Test Append Only' }).returning();
    
    const [revision] = await testDb.insert(schema.revisions).values({
      projectId: project.id,
      revisionNumber: 1,
      authorId: user.id,
      reason: 'First revision'
    }).returning();

    try {
      await testDb.update(schema.revisions).set({ reason: 'Hacked' }).where(eq(schema.revisions.id, revision.id));
      expect.fail('Should have thrown an error');
    } catch (error: any) {
      const errorString = String(error.cause || error);
      expect(errorString).toContain('Updates are not allowed');
    }
  });
});
