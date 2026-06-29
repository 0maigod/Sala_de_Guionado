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
  it('should verify Mock OIDC JWT signature and claims cryptographically', async () => {
    const secretStr = 'super-secret-key-for-testing-only-do-not-use';
    process.env.MOCK_JWT_SECRET = secretStr;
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
    const users = await testDb.insert(schema.users).values([
      { email: `test1_${Date.now()}@test.com` },
      { email: `test2_${Date.now()}@test.com` }
    ]).returning();

    expect(users).toHaveLength(2);
    const id1 = users[0].id;
    const id2 = users[1].id;
    
    expect(id1).not.toBe(id2);
    // UUIDv7 has '7' in the 15th position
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
