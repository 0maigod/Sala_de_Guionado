import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/db';
import { sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

describe('Triggers Integration (SQL Direct)', () => {
  beforeEach(async () => {
    // Clear out base tables to avoid FK issues
    await db.execute(sql`TRUNCATE TABLE projects CASCADE`);
    await db.execute(sql`TRUNCATE TABLE users CASCADE`);
  });

  async function setupBase() {
    const userId = randomUUID();
    const projectId = randomUUID();
    const revisionId = randomUUID();
    const provenanceId = randomUUID();

    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, 'trigger-test@example.com')`);
    await db.execute(sql`INSERT INTO projects (id, name) VALUES (${projectId}, 'Trigger Test Project')`);
    await db.execute(sql`INSERT INTO revisions (id, project_id, revision_number, author_id, reason) VALUES (${revisionId}, ${projectId}, 1, ${userId}, 'Base')`);
    await db.execute(sql`INSERT INTO narrative_provenance (id, project_id, provenance_type, created_by) VALUES (${provenanceId}, ${projectId}, 'user', ${userId})`);

    return { userId, projectId, revisionId, provenanceId };
  }

  const tablesToTest = [
    'narrative_statement_versions',
    'character_relationship_versions',
    'project_principle_versions',
    'open_question_versions'
  ];

  for (const tableName of tablesToTest) {
    it(`should reject UPDATE and DELETE on ${tableName}`, async () => {
      const { userId, projectId, revisionId, provenanceId } = await setupBase();
      const entityId = randomUUID();
      const statementId = randomUUID();
      const relId = randomUUID();
      const principleId = randomUUID();
      const questionId = randomUUID();
      
      const recordId = randomUUID();

      // We need to satisfy basic FK constraints depending on the table.
      // So we insert parents dynamically.
      await db.execute(sql`INSERT INTO narrative_entities (id, project_id, entity_type) VALUES (${entityId}, ${projectId}, 'character')`);
      await db.execute(sql`INSERT INTO characters (id, project_id) VALUES (${entityId}, ${projectId})`);

      if (tableName === 'narrative_statement_versions' || tableName === 'narrative_statement_knowledge') {
        await db.execute(sql`INSERT INTO narrative_statements (id, project_id, statement_kind, subject_entity_id, created_by) VALUES (${statementId}, ${projectId}, 'canonical_fact', ${entityId}, ${userId})`);
      }
      if (tableName === 'character_relationship_versions') {
        const char2 = randomUUID();
        await db.execute(sql`INSERT INTO narrative_entities (id, project_id, entity_type) VALUES (${char2}, ${projectId}, 'character')`);
        await db.execute(sql`INSERT INTO characters (id, project_id) VALUES (${char2}, ${projectId})`);
        const [idA, idB] = [entityId, char2].sort();
        await db.execute(sql`INSERT INTO narrative_entities (id, project_id, entity_type) VALUES (${relId}, ${projectId}, 'relationship')`);
        await db.execute(sql`INSERT INTO character_relationships (id, project_id, character_a_id, character_b_id, created_by) VALUES (${relId}, ${projectId}, ${idA}, ${idB}, ${userId})`);
      }
      if (tableName === 'project_principle_versions') {
        await db.execute(sql`INSERT INTO project_principles (id, project_id, created_by) VALUES (${principleId}, ${projectId}, ${userId})`);
      }
      if (tableName === 'open_question_versions') {
        await db.execute(sql`INSERT INTO open_questions (id, project_id, related_entity_id, created_by) VALUES (${questionId}, ${projectId}, ${entityId}, ${userId})`);
      }

      // Insert valid record
      let insertSql;
      if (tableName === 'narrative_statement_versions') {
        insertSql = sql`INSERT INTO narrative_statement_versions (id, statement_id, project_id, revision_id, provenance_id, content, truth_status, temporal_scope_type, knowledge_policy, status, created_by) 
        VALUES (${recordId}, ${statementId}, ${projectId}, ${revisionId}, ${provenanceId}, 'Test Content', 'true_in_canon', 'unknown', 'public', 'active', ${userId})`;
      } else if (tableName === 'character_relationship_versions') {
        insertSql = sql`INSERT INTO character_relationship_versions (id, relationship_id, project_id, revision_id, provenance_id, label, status, created_by) 
        VALUES (${recordId}, ${relId}, ${projectId}, ${revisionId}, ${provenanceId}, 'friend', 'active', ${userId})`;
      } else if (tableName === 'project_principle_versions') {
        insertSql = sql`INSERT INTO project_principle_versions (id, principle_id, project_id, revision_id, provenance_id, content, status, created_by) 
        VALUES (${recordId}, ${principleId}, ${projectId}, ${revisionId}, ${provenanceId}, 'Content', 'active', ${userId})`;
      } else if (tableName === 'open_question_versions') {
        insertSql = sql`INSERT INTO open_question_versions (id, question_id, project_id, revision_id, provenance_id, content, status, created_by) 
        VALUES (${recordId}, ${questionId}, ${projectId}, ${revisionId}, ${provenanceId}, 'Content', 'open', ${userId})`;
      } else if (tableName === 'narrative_statement_knowledge') {
        const stmtVerId = randomUUID();
        await db.execute(sql`INSERT INTO narrative_statement_versions (id, statement_id, project_id, revision_id, provenance_id, content, truth_status, temporal_scope_type, knowledge_policy, status, created_by) 
        VALUES (${stmtVerId}, ${statementId}, ${projectId}, ${revisionId}, ${provenanceId}, 'Test Content', 'true_in_canon', 'unknown', 'public', 'active', ${userId})`);
        
        insertSql = sql`INSERT INTO narrative_statement_knowledge (statement_version_id, project_id, character_id) 
        VALUES (${stmtVerId}, ${projectId}, ${entityId})`;
      }

      await db.execute(insertSql!);

      // Assert UPDATE fails
      let updateSql: any;
      if (tableName === 'narrative_statement_knowledge') {
        // Just try updating the character_id to something else
        updateSql = sql.raw(`UPDATE ${tableName} SET character_id = '${randomUUID()}'`);
      } else if (tableName === 'open_question_versions') {
        updateSql = sql`UPDATE open_question_versions SET status = 'resolved' WHERE id = ${recordId}`;
      } else {
        updateSql = sql`UPDATE ${sql.raw(tableName)} SET status = 'archived' WHERE id = ${recordId}`;
      }
      
      await expect(db.execute(updateSql)).rejects.toThrow();

      // Assert DELETE fails
      let deleteSql;
      if (tableName === 'narrative_statement_knowledge') {
        deleteSql = sql.raw(`DELETE FROM ${tableName}`);
      } else {
        deleteSql = sql`DELETE FROM ${sql.raw(tableName)} WHERE id = ${recordId}`;
      }

      await expect(db.execute(deleteSql)).rejects.toThrow();
    });
  }
  
  it('should verify narrative_provenance is immutable if we attempt update', async () => {
    const { userId, projectId, revisionId, provenanceId } = await setupBase();
    await expect(db.execute(sql`UPDATE narrative_provenance SET provenance_type = 'system' WHERE id = ${provenanceId}`)).rejects.toThrow();
    await expect(db.execute(sql`DELETE FROM narrative_provenance WHERE id = ${provenanceId}`)).rejects.toThrow();
  });
});
