import { db } from '@/db';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { characterDrafts } from '@/db/schema/character_drafts';
import { projectMembers } from '@/db/schema/core';
import { eq, and, desc, inArray } from 'drizzle-orm';
import { RELATIONSHIP_EXPLORATION_V1 } from '@/lib/questionnaires/relationship-exploration-v1';

export class GetCharacterRelationshipDraftStateUseCase {
  async execute(projectId: string, userId: string, draftId: string) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    // 2. Fetch draft
    const [draft] = await db.select()
      .from(characterRelationshipDrafts)
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

    if (!draft) {
      throw new Error('Relationship draft not found');
    }

    // 3. Fetch both characters
    const [firstChar, secondChar] = await Promise.all([
      db.select().from(characterDrafts).where(eq(characterDrafts.id, draft.firstCharacterDraftId)).limit(1),
      db.select().from(characterDrafts).where(eq(characterDrafts.id, draft.secondCharacterDraftId)).limit(1)
    ]);

    // 4. Fetch the 12 base field identities
    const fields = await db.select()
      .from(characterRelationshipDraftFields)
      .where(eq(characterRelationshipDraftFields.relationshipDraftId, draft.id));

    // 5. Fetch latest version for each field
    // Ideally we would use a LATERAL JOIN, but we can just fetch the recent versions in JS since there are max 12 fields and typically a few versions.
    // For simplicity, we fetch all versions for these fields, but in a large db we should group.
    // We will just fetch all versions for these fields ordered by desc, then pick the first per field.
    const fieldIds = fields.map(f => f.id);
    let allVersions: any[] = [];
    if (fieldIds.length > 0) {
      allVersions = await db.select()
        .from(characterRelationshipDraftFieldVersions)
        .where(inArray(characterRelationshipDraftFieldVersions.fieldId, fieldIds))
        .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));
    }

    const latestVersionsMap: Record<string, any> = {};
    for (const v of allVersions) {
      if (!latestVersionsMap[v.fieldId]) {
        latestVersionsMap[v.fieldId] = v;
      }
    }

    // 6. Calculate progress
    let completedSections = 0;

    const progressMap: Record<string, boolean> = {};

    for (const section of RELATIONSHIP_EXPLORATION_V1) {
      let sectionCompleted = false;
      
      if (section.type === 'shared') {
        const sharedField = fields.find(f => f.sectionKey === section.key && f.perspective === 'shared');
        if (sharedField) {
           const version = latestVersionsMap[sharedField.id];
           if (version) {
              if ((version.content && version.content.trim() !== '') || version.interactionMode === 'leave_open') {
                 sectionCompleted = true;
              }
           }
        }
      } else {
        const atobField = fields.find(f => f.sectionKey === section.key && f.perspective === 'a_to_b');
        const btoaField = fields.find(f => f.sectionKey === section.key && f.perspective === 'b_to_a');
        if (atobField && btoaField) {
           const vAtoB = latestVersionsMap[atobField.id];
           const vBtoA = latestVersionsMap[btoaField.id];
           
           if (vAtoB && vBtoA) {
               const atobDone = (vAtoB.content && vAtoB.content.trim() !== '') || vAtoB.interactionMode === 'leave_open';
               const btoaDone = (vBtoA.content && vBtoA.content.trim() !== '') || vBtoA.interactionMode === 'leave_open';
               if (atobDone && btoaDone) {
                 sectionCompleted = true;
               }
           }
        }
      }

      if (sectionCompleted) {
        completedSections++;
      }
      progressMap[section.key] = sectionCompleted;
    }

    // Prepare response
    const fieldStates = fields.map(f => {
       const latestVersion = latestVersionsMap[f.id];
       return {
          fieldId: f.id,
          sectionKey: f.sectionKey,
          perspective: f.perspective,
          latestVersion: latestVersion || null
       };
    });

    return {
      draft,
      firstCharacter: firstChar[0],
      secondCharacter: secondChar[0],
      fields: fieldStates,
      progress: {
        completedSections,
        totalSections: 8,
        progressMap
      }
    };
  }
}
