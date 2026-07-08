import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { sql } from 'drizzle-orm';
import { normalizeCharacterPair } from '@/lib/questionnaires/relationship-exploration-v1';
import crypto from 'crypto';

describe('UUID Normalization vs PostgreSQL', () => {
  it('should match PostgreSQL uuid comparison order', async () => {
    // Generate some random UUIDs
    const uuids = Array.from({ length: 100 }, () => crypto.randomUUID());
    
    for (let i = 0; i < uuids.length - 1; i++) {
      const charA = uuids[i];
      const charB = uuids[i + 1];
      
      if (charA === charB) continue;
      
      // Node.js/TypeScript normalization
      const { first: tsFirst, second: tsSecond } = normalizeCharacterPair(charA, charB);
      
      // PostgreSQL comparison
      const pgResult: any = await db.execute(sql`SELECT (${charA}::uuid < ${charB}::uuid) as a_less_than_b`);
      const aLessThanB = pgResult[0].a_less_than_b;
      
      const pgFirst = aLessThanB ? charA : charB;
      const pgSecond = aLessThanB ? charB : charA;
      
      expect(tsFirst).toBe(pgFirst);
      expect(tsSecond).toBe(pgSecond);
    }
  });

  it('should throw error on identical UUIDs', () => {
    const id = crypto.randomUUID();
    expect(() => normalizeCharacterPair(id, id)).toThrow('Characters cannot be related to themselves');
  });
});
