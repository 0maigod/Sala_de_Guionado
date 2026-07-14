import { db } from '@/db';
import { characters, characterVersions, revisions, projects, auditEvents, projectCounters, narrativeEntities, narrativeEntityCharacters, narrativeStatements, narrativeStatementVersions, narrativeProvenance, idempotencyKeys } from '@/db/schema';
import { eq, sql, and } from 'drizzle-orm';
import { projectMembers } from '@/db/schema';

import { createHash } from 'crypto';

import { generateCanonicalHash } from '@/utils/canonical-hash';

export class CreateCharacterUseCase {
  async execute(params: { projectId: string; authorId: string; expectedBaseRevisionId?: string; name: string; role: string; description?: string; initialFacts: string[], clientActionId: string }) {
    const requestPayload = { name: params.name, role: params.role, description: params.description, initialFacts: params.initialFacts };
    const requestHash = generateCanonicalHash(requestPayload);

    return await db.transaction(async (tx) => {
      // 0. Idempotency Check
      // Attempt to insert pending idempotency key using ON CONFLICT DO NOTHING.
      const insertedKeys = await tx.insert(idempotencyKeys).values({
        projectId: params.projectId,
        commandType: 'CreateCharacter',
        clientActionId: params.clientActionId,
        requestedBy: params.authorId,
        requestHash: requestHash,
        status: 'pending'
      }).onConflictDoNothing({
        target: [idempotencyKeys.projectId, idempotencyKeys.commandType, idempotencyKeys.clientActionId]
      }).returning();

      let idempKey;

      if (insertedKeys.length === 0) {
        // It already exists, but might still be pending in another transaction.
        // We use FOR UPDATE to block until the other transaction commits or rolls back.
        const [existingKey] = await tx.select().from(idempotencyKeys).where(
          and(
            eq(idempotencyKeys.projectId, params.projectId),
            eq(idempotencyKeys.commandType, 'CreateCharacter'),
            eq(idempotencyKeys.clientActionId, params.clientActionId)
          )
        ).limit(1).for('update');

        if (!existingKey) {
          // If the other transaction rolled back, the key is gone.
          throw new Error('IDEMPOTENCY_KEY_DISAPPEARED: Please retry the operation');
        }

        if (existingKey.requestedBy !== params.authorId) {
          throw new Error('IDEMPOTENCY_KEY_REUSED: User mismatch');
        }
        if (existingKey.requestHash !== requestHash) {
          throw new Error('IDEMPOTENCY_KEY_REUSED: Payload mismatch');
        }

        if (existingKey.status === 'completed') {
          return {
            characterId: existingKey.resultEntityId,
            revisionId: existingKey.resultRevisionId
          };
        } else {
          throw new Error('IDEMPOTENCY_STATE_INVALID: Existing key stuck in pending state');
        }
      } else {
        idempKey = insertedKeys[0];
      }

      // 0.5. Authorization check
      const [member] = await tx.select().from(projectMembers)
        .where(and(eq(projectMembers.projectId, params.projectId), eq(projectMembers.userId, params.authorId)))
        .limit(1);
      if (!member) throw new Error('Unauthorized: Author is not a project member');

      // 1. Get current project to check OCC and parent revision
      const projectRes = await tx.select().from(projects).where(eq(projects.id, params.projectId)).limit(1);
      if (!projectRes.length) throw new Error('Project not found');
      const project = projectRes[0];

      if (params.expectedBaseRevisionId && project.currentRevisionId !== params.expectedBaseRevisionId) {
        throw new Error('ObsoleteBaseRevisionError: The project has been modified by someone else.');
      }

      // 2. Get next revision number
      const [counter] = await tx.update(projectCounters)
        .set({ revisionCounter: sql`${projectCounters.revisionCounter} + 1` })
        .where(eq(projectCounters.projectId, params.projectId))
        .returning();
      
      let nextRevisionNumber = counter ? counter.revisionCounter : 2;

      // 2. Create Revision
      const [revision] = await tx.insert(revisions).values({
        projectId: params.projectId,
        revisionNumber: nextRevisionNumber,
        parentRevisionId: project.currentRevisionId,
        authorId: params.authorId,
        reason: `Created character: ${params.name}`,
      }).returning();

      // 3. Create Character identity
      const [character] = await tx.insert(characters).values({
        projectId: params.projectId,
      }).returning();

      // 4. Create Character Version
      await tx.insert(characterVersions).values({
        characterId: character.id,
        revisionId: revision.id,
        name: params.name,
        role: params.role,
        description: params.description,
      });

      // 5. Create initial statements (replaces facts)
      if (params.initialFacts && params.initialFacts.length > 0) {
        // Create canonical entity wrapper for the character
        const [entity] = await tx.insert(narrativeEntities).values({
          projectId: params.projectId,
          entityType: 'character'
        }).returning();

        await tx.insert(narrativeEntityCharacters).values({
          entityId: entity.id,
          projectId: params.projectId,
          entityType: 'character',
          characterId: character.id
        });

        // We need a shared provenance for these creations since they are manual
        const [provenance] = await tx.insert(narrativeProvenance).values({
          projectId: params.projectId,
          provenanceType: 'user',
          createdBy: params.authorId,
          originatingCommandId: idempKey.id
        }).returning();

        for (const factText of params.initialFacts) {
          const [statement] = await tx.insert(narrativeStatements).values({
            projectId: params.projectId,
            statementKind: 'canonical_fact',
            subjectEntityId: entity.id,
            createdBy: params.authorId
          }).returning();

          await tx.insert(narrativeStatementVersions).values({
            statementId: statement.id,
            projectId: params.projectId,
            revisionId: revision.id,
            content: factText,
            truthStatus: 'true_in_canon',
            temporalScopeType: 'unknown',
            knowledgePolicy: 'public',
            status: 'active',
            provenanceId: provenance.id,
            createdBy: params.authorId
          });
        }
      }

      // 6. Update current revision
      await tx.update(projects)
        .set({ currentRevisionId: revision.id })
        .where(eq(projects.id, params.projectId));

      // 7. Audit Event
      await tx.insert(auditEvents).values({
        projectId: params.projectId,
        userId: params.authorId,
        action: 'CHARACTER_CREATED',
        details: { characterId: character.id, revisionId: revision.id },
      });

      // 8. Update idempotency key
      await tx.update(idempotencyKeys)
        .set({
          status: 'completed',
          resultEntityType: 'character',
          resultEntityId: character.id,
          resultRevisionId: revision.id,
          responsePayload: { characterId: character.id, revisionId: revision.id },
          completedAt: new Date()
        })
        .where(eq(idempotencyKeys.id, idempKey.id));

      return { characterId: character.id, revisionId: revision.id };
    });
  }
}
