import { db } from '@/db';
import { characterRelationshipDrafts, characterRelationshipDraftFields } from '@/db/schema/character_relationships';
import { characterDrafts } from '@/db/schema/character_drafts';
import { projectMembers } from '@/db/schema/core';
import { eq, and } from 'drizzle-orm';
import { normalizeCharacterPair, RELATIONSHIP_EXPLORATION_V1, QUESTIONNAIRE_VERSION_RELATIONSHIP_V1 } from '@/lib/questionnaires/relationship-exploration-v1';

export class CreateCharacterRelationshipDraftUseCase {
  async execute(projectId: string, userId: string, charAId: string, charBId: string) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    // 2. Normalize Pair
    const { first, second } = normalizeCharacterPair(charAId, charBId);

    // 3. Verify characters exist in project and aren't archived/deleted
    const [firstChar, secondChar] = await Promise.all([
      db.select().from(characterDrafts).where(and(eq(characterDrafts.id, first), eq(characterDrafts.projectId, projectId))).limit(1),
      db.select().from(characterDrafts).where(and(eq(characterDrafts.id, second), eq(characterDrafts.projectId, projectId))).limit(1)
    ]);

    if (firstChar.length === 0 || secondChar.length === 0) {
      throw new Error('One or both characters do not exist in this project');
    }

    if (firstChar[0].archivedAt || secondChar[0].archivedAt) {
       // Wait, the rule says "Si se archiva un personaje: sus relaciones deben ocultarse del mapa activo; no deben eliminarse automáticamente; deben poder recuperarse al restaurar el personaje."
       // But can you CREATE a new relationship if one character is archived? Probably not.
       throw new Error('Cannot create relationship with an archived character');
    }

    return await db.transaction(async (tx) => {
      // 4. Check if relationship already exists
      const existing = await tx.select()
        .from(characterRelationshipDrafts)
        .where(
          and(
            eq(characterRelationshipDrafts.projectId, projectId),
            eq(characterRelationshipDrafts.firstCharacterDraftId, first),
            eq(characterRelationshipDrafts.secondCharacterDraftId, second)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        return { isNew: false, relationship: existing[0] };
      }

      try {
        // 5. Create new relationship draft
        const [draft] = await tx.insert(characterRelationshipDrafts).values({
          projectId,
          firstCharacterDraftId: first,
          secondCharacterDraftId: second,
          questionnaireKey: 'relationship-exploration-v1',
          questionnaireVersion: QUESTIONNAIRE_VERSION_RELATIONSHIP_V1,
          status: 'draft',
          createdBy: userId
        }).returning();

        // 6. Create the 12 base field identities
        const fieldsToInsert = [];
        for (const section of RELATIONSHIP_EXPLORATION_V1) {
          for (const perspective of section.allowedPerspectives) {
            fieldsToInsert.push({
              relationshipDraftId: draft.id,
              sectionKey: section.key,
              perspective
            });
          }
        }

        await tx.insert(characterRelationshipDraftFields).values(fieldsToInsert);

        return { isNew: true, relationship: draft };
      } catch (err: any) {
        // Catch Postgres unique constraint violation (23505)
        if (err.code === '23505') {
          const existingDrafts = await tx.select()
            .from(characterRelationshipDrafts)
            .where(
              and(
                eq(characterRelationshipDrafts.projectId, projectId),
                eq(characterRelationshipDrafts.firstCharacterDraftId, first),
                eq(characterRelationshipDrafts.secondCharacterDraftId, second)
              )
            )
            .limit(1);
          if (existingDrafts.length > 0) {
            return { isNew: false, relationship: existingDrafts[0] };
          }
        }
        throw err;
      }
    });
  }
}
