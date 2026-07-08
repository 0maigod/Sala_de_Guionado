import { db } from '@/db';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { characterDrafts } from '@/db/schema/character_drafts';
import { projectMembers } from '@/db/schema/core';
import { eq, and, inArray, desc } from 'drizzle-orm';

export class GetCharacterRelationshipDraftsStateUseCase {
  async execute(projectId: string, userId: string) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    // 2. Fetch all characters
    const characters = await db.select()
      .from(characterDrafts)
      .where(eq(characterDrafts.projectId, projectId))
      .orderBy(characterDrafts.position);

    // 3. Fetch all relationship drafts
    const drafts = await db.select()
      .from(characterRelationshipDrafts)
      .where(eq(characterRelationshipDrafts.projectId, projectId));

    if (drafts.length === 0) {
      return { characters, relationships: [] };
    }

    // 4. We want to extract just the 'visible_link' for the map summary.
    // So we fetch the field for 'visible_link' for all relationships.
    const draftIds = drafts.map(d => d.id);
    const visibleLinkFields = await db.select()
      .from(characterRelationshipDraftFields)
      .where(
        and(
          inArray(characterRelationshipDraftFields.relationshipDraftId, draftIds),
          eq(characterRelationshipDraftFields.sectionKey, 'visible_link')
        )
      );

    let latestVisibleLinkVersionsMap: Record<string, any> = {};

    if (visibleLinkFields.length > 0) {
      const fieldIds = visibleLinkFields.map(f => f.id);
      
      const visibleLinkVersions = await db.select()
        .from(characterRelationshipDraftFieldVersions)
        .where(inArray(characterRelationshipDraftFieldVersions.fieldId, fieldIds))
        .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));

      const fieldVersionsMap: Record<string, any> = {};
      for (const v of visibleLinkVersions) {
        if (!fieldVersionsMap[v.fieldId]) {
          fieldVersionsMap[v.fieldId] = v;
        }
      }

      for (const field of visibleLinkFields) {
         latestVisibleLinkVersionsMap[field.relationshipDraftId] = fieldVersionsMap[field.id];
      }
    }

    // Calculate generic progress or return just the status. The UI will just use the aggregate status.
    const relationships = drafts.map(d => {
      const latestVersion = latestVisibleLinkVersionsMap[d.id];
      return {
        id: d.id,
        firstCharacterDraftId: d.firstCharacterDraftId,
        secondCharacterDraftId: d.secondCharacterDraftId,
        status: d.status,
        archivedAt: d.archivedAt,
        visibleLink: latestVersion ? {
          content: latestVersion.content,
          answerStatus: latestVersion.answerStatus,
          interactionMode: latestVersion.interactionMode
        } : null
      };
    });

    return {
      characters,
      relationships
    };
  }
}
