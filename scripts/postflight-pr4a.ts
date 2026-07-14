import { db } from '../src/db';
import { sql } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

async function check(name: string, query: ReturnType<typeof sql>) {
  const result = await db.execute(query);
  const count = result.length;
  if (count > 0) {
    console.log(`[FAIL] ${name}: ${count}`);
    return count;
  } else {
    console.log(`[PASS] ${name}: 0`);
    return 0;
  }
}

async function checkBool(name: string, ok: boolean) {
  if (ok) {
    console.log(`[PASS] ${name}`);
    return 0;
  } else {
    console.log(`[FAIL] ${name}`);
    return 1;
  }
}

async function postflight() {
  console.log('--- Postflight Checks ---');
  let errors = 0;

  errors += await check('orphan_statements', sql`SELECT id FROM narrative_statements WHERE subject_entity_id NOT IN (SELECT id FROM narrative_entities)`);
  errors += await check('statements_without_versions', sql`SELECT id FROM narrative_statements WHERE id NOT IN (SELECT statement_id FROM narrative_statement_versions)`);
  errors += await check('orphan_statement_versions', sql`SELECT id FROM narrative_statement_versions WHERE statement_id NOT IN (SELECT id FROM narrative_statements)`);
  errors += await check('missing_revisions', sql`SELECT id FROM narrative_statement_versions WHERE revision_id NOT IN (SELECT id FROM revisions)`);
  errors += await check('cross_project_statement_revisions', sql`
    SELECT v.id FROM narrative_statement_versions v
    JOIN revisions r ON v.revision_id = r.id
    WHERE v.project_id != r.project_id
  `);
  errors += await check('cross_statement_base_versions', sql`
    SELECT v.id FROM narrative_statement_versions v
    JOIN narrative_statement_versions base ON v.base_statement_version_id = base.id
    WHERE v.statement_id != base.statement_id
  `);
  errors += await check('multiple_versions_per_revision', sql`
    SELECT statement_id, revision_id FROM narrative_statement_versions
    GROUP BY statement_id, revision_id HAVING count(*) > 1
  `);
  errors += await check('invalid_binding_entity_type', sql`
    SELECT entity_id FROM narrative_entity_characters WHERE entity_type != 'character'
  `);
  errors += await check('cross_project_bindings', sql`
    SELECT e.id FROM narrative_entities e
    JOIN characters c ON e.id = c.id
    WHERE e.project_id != c.project_id
  `);
  errors += await check('cross_project_subjects', sql`
    SELECT s.id FROM narrative_statements s
    JOIN narrative_entities sub ON s.subject_entity_id = sub.id
    WHERE s.project_id != sub.project_id
  `);
  errors += await check('cross_project_objects', sql`
    SELECT s.id FROM narrative_statements s
    JOIN narrative_entities obj ON s.object_entity_id = obj.id
    WHERE s.project_id != obj.project_id
  `);
  errors += await check('cross_project_knowledge', sql`
    SELECT k.statement_version_id FROM narrative_statement_knowledge k
    JOIN narrative_statement_versions v ON k.statement_version_id = v.id
    JOIN characters c ON k.character_id = c.id
    WHERE v.project_id != c.project_id
  `);
  errors += await check('invalid_knowledge_policy', sql`
    SELECT id FROM narrative_statement_versions WHERE knowledge_policy NOT IN ('public', 'restricted', 'unknown_to_characters', 'author_only', 'unspecified')
  `);
  errors += await check('invalid_truth_status', sql`
    SELECT id FROM narrative_statement_versions WHERE truth_status NOT IN ('true_in_canon', 'false_in_canon', 'unknown_in_canon', 'not_applicable')
  `);
  errors += await check('invalid_temporal_scope', sql`
    SELECT id FROM narrative_statement_versions WHERE temporal_scope_type NOT IN ('timeless', 'current', 'past', 'future_expected', 'valid_during_range', 'unknown')
  `);
  errors += await check('legacy_facts_without_mapping', sql`
    SELECT f.id FROM character_facts f JOIN character_fact_versions v ON v.fact_id = f.id WHERE f.id NOT IN (SELECT legacy_character_fact_id FROM narrative_statement_legacy_mappings)
  `);
  errors += await check('legacy_versions_without_mapping', sql`
    SELECT id FROM character_fact_versions WHERE id NOT IN (SELECT legacy_character_fact_version_id FROM narrative_statement_version_legacy_mappings)
  `);
  errors += await check('duplicate_fact_mappings', sql`
    SELECT legacy_character_fact_id FROM narrative_statement_legacy_mappings GROUP BY legacy_character_fact_id HAVING count(*) > 1
  `);
  errors += await check('duplicate_version_mappings', sql`
    SELECT legacy_character_fact_version_id FROM narrative_statement_version_legacy_mappings GROUP BY legacy_character_fact_version_id HAVING count(*) > 1
  `);
  errors += await check('new_writes_in_character_facts', sql`
    SELECT f.id FROM character_facts f JOIN character_fact_versions v ON v.fact_id = f.id WHERE f.id NOT IN (SELECT legacy_character_fact_id FROM narrative_statement_legacy_mappings) AND f.id NOT IN (SELECT rollback_character_fact_id FROM pr4a_rollback_fact_mappings)
  `);

  // Triggers check
  const triggers = await db.execute(sql`SELECT trigger_name FROM information_schema.triggers WHERE event_object_table IN ('narrative_statement_versions', 'character_relationship_versions', 'project_principle_versions', 'open_question_versions')`);
  errors += await checkBool('triggers_exist', triggers.length >= 4);

  // Journal check
  const journalPath = path.join(process.cwd(), 'src/db/migrations/meta/_journal.json');
  let journalOk = false;
  if (fs.existsSync(journalPath)) {
    const data = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
    if (data.entries.some((e: any) => e.tag === '0018_pr4a_schema_preflight')) {
      journalOk = true;
    }
  }
  errors += await checkBool('migration_0018_in_journal', journalOk);

  console.log('Postflight complete.');
  
  if (errors > 0) {
    console.error(`❌ Postflight failed with ${errors} blocking violations.`);
    process.exit(1);
  } else {
    console.log('✅ Postflight passed. All data integrity constraints verified.');
    process.exit(0);
  }
}
postflight();
