import { db } from '@/db';
import { projectMembers } from '@/db/schema/core';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { characterDrafts } from '@/db/schema/character_drafts';
import { eq, and, desc, inArray } from 'drizzle-orm';

export class GetCharacterRelationshipDraftUseCase {
  async execute(projectId: string, userId: string, draftId: string) {
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    const [draft] = await db.select()
      .from(characterRelationshipDrafts)
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

    if (!draft) throw new Error('Relationship not found');

    const [firstChar, secondChar] = await Promise.all([
      db.select().from(characterDrafts).where(eq(characterDrafts.id, draft.firstCharacterDraftId)).limit(1),
      db.select().from(characterDrafts).where(eq(characterDrafts.id, draft.secondCharacterDraftId)).limit(1)
    ]);

    const fields = await db.select()
      .from(characterRelationshipDraftFields)
      .where(eq(characterRelationshipDraftFields.relationshipDraftId, draftId));

    const fieldsWithVersions = [];

    if (fields.length > 0) {
      const fieldIds = fields.map(f => f.id);
      const allVersions = await db.select()
        .from(characterRelationshipDraftFieldVersions)
        .where(inArray(characterRelationshipDraftFieldVersions.fieldId, fieldIds))
        .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));

      const fieldVersionsMap: Record<string, any> = {};
      for (const v of allVersions) {
        if (!fieldVersionsMap[v.fieldId]) {
          fieldVersionsMap[v.fieldId] = v;
        }
      }

      for (const field of fields) {
        const latest = fieldVersionsMap[field.id];
        if (latest) {
          fieldsWithVersions.push({
            id: field.id, // we don't strictly need fieldId exposed to UI, but we can
            sectionKey: field.sectionKey,
            perspective: field.perspective,
            serverVersionId: latest.id,
            content: latest.content,
            answerStatus: latest.answerStatus,
            interactionMode: latest.interactionMode,
            provenance: latest.provenance,
            createdAt: latest.createdAt
          });
        }
      }
    }

    return {
      draft: {
        id: draft.id,
        projectId: draft.projectId,
        firstCharacterDraftId: draft.firstCharacterDraftId,
        secondCharacterDraftId: draft.secondCharacterDraftId,
        status: draft.status,
        archivedAt: draft.archivedAt,
        progress: (draft as any).progress || {}
      },
      characters: {
        first: firstChar[0],
        second: secondChar[0]
      },
      fields: fieldsWithVersions
    };
  }
}
