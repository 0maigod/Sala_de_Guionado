import { characterFacts, characterFactVersions } from '../src/db/schema/narrative';
import { db } from '../src/db';
import { sql, eq } from 'drizzle-orm';
import { 
  narrativeStatements, 
  
  
  narrativeEntityCharacters,
  narrativeStatementVersions,
  narrativeStatementLegacyMappings,
  pr4aRollbackFactMappings,
  pr4aRollbackFactVersionMappings
} from '../src/db/schema/canonical';
import { randomUUID } from 'crypto';

async function rollbackCanonicalFacts() {
  console.log('--- Starting Reverse Migration: narrative_statements -> characterFacts ---');

  // We only revert canonical_fact for characters
  const statementsToRevert = await db.select({
    statementId: narrativeStatements.id,
    characterId: narrativeEntityCharacters.characterId,
    projectId: narrativeStatements.projectId,
  })
  .from(narrativeStatements)
  .innerJoin(narrativeEntityCharacters, eq(narrativeStatements.subjectEntityId, narrativeEntityCharacters.entityId))
  .where(eq(narrativeStatements.statementKind, 'canonical_fact'));

  console.log(`Found ${statementsToRevert.length} canonical_facts for characters to revert.`);

  let totalStatementsReverted = 0;
  let totalStatementsSkipped = 0;
  let totalVersionsReverted = 0;
  let totalVersionsSkipped = 0;
  let totalErrors = 0;
  const errorDetails: string[] = [];

  for (const stmt of statementsToRevert) {
    // We only process statements that DO NOT have a backfill mapping (i.e., created after cutover)
    const legacyMapping = await db.select().from(narrativeStatementLegacyMappings)
      .where(eq(narrativeStatementLegacyMappings.narrativeStatementId, stmt.statementId))
      .limit(1);

    if (legacyMapping.length > 0) {
      totalStatementsSkipped++;
      continue;
    }

    // It's a completely NEW fact created after PR 4A cutover
    // Check if we already rolled it back in a previous run
    const rollbackMapping = await db.select().from(pr4aRollbackFactMappings)
      .where(eq(pr4aRollbackFactMappings.narrativeStatementId, stmt.statementId))
      .limit(1);

    let factId: string;
    if (rollbackMapping.length > 0) {
      factId = rollbackMapping[0].rollbackCharacterFactId;
      totalStatementsSkipped++;
    } else {
      factId = randomUUID();
      try {
        await db.transaction(async (tx) => {
          await tx.insert(characterFacts).values({
            id: factId,
            characterId: stmt.characterId
          });
          
          await tx.insert(pr4aRollbackFactMappings).values({
            narrativeStatementId: stmt.statementId,
            rollbackCharacterFactId: factId
          });
        });
        totalStatementsReverted++;
      } catch (err: any) {
        errorDetails.push(`Error reverting statement ${stmt.statementId}: ${err.message}`);
        totalErrors++;
        continue;
      }
    }

    // Now migrate versions for this new fact
    const versions = await db.select().from(narrativeStatementVersions)
      .where(eq(narrativeStatementVersions.statementId, stmt.statementId));

    for (const v of versions) {
      const vMap = await db.select().from(pr4aRollbackFactVersionMappings)
        .where(eq(pr4aRollbackFactVersionMappings.narrativeStatementVersionId, v.id))
        .limit(1);
      
      if (vMap.length === 0) {
        const legacyVersionId = randomUUID();
        try {
          await db.transaction(async (tx) => {
            await tx.insert(characterFactVersions).values({
              id: legacyVersionId,
              factId,
              revisionId: v.revisionId,
              factText: v.content,
            });

            await tx.insert(pr4aRollbackFactVersionMappings).values({
              narrativeStatementVersionId: v.id,
              rollbackCharacterFactVersionId: legacyVersionId
            });
          });
          totalVersionsReverted++;
        } catch (err: any) {
          errorDetails.push(`Error reverting version ${v.id}: ${err.message}`);
          totalErrors++;
          continue;
        }
      } else {
        totalVersionsSkipped++;
      }
    }
  }

  const payloadHash = randomUUID();

  let status = 'completed';
  if (totalErrors > 0) {
    status = 'completed_with_exceptions';
  }

  const report = {
    status,
    runHash: payloadHash,
    statements: {
      found: statementsToRevert.length,
      reverted: totalStatementsReverted,
      skipped: totalStatementsSkipped
    },
    versions: {
      reverted: totalVersionsReverted,
      skipped: totalVersionsSkipped
    },
    errors: totalErrors,
    errorDetails: errorDetails.length > 0 ? errorDetails : undefined
  };

  console.log(JSON.stringify(report, null, 2));

  if (status === 'completed') {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

rollbackCanonicalFacts().catch(e => {
  console.error(JSON.stringify({
    status: 'failed_fatally',
    error: String(e)
  }, null, 2));
  process.exit(1);
});
