import { db } from '@/db';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { characterDrafts } from '@/db/schema/character_drafts';
import { projectMembers } from '@/db/schema/core';
import { eq, and, desc, inArray } from 'drizzle-orm';
import { RELATIONSHIP_EXPLORATION_V1 } from '@/lib/questionnaires/relationship-exploration-v1';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class SaveRelationshipDraftFieldUseCase {
  async execute(
    projectId: string,
    userId: string,
    draftId: string,
    sectionKey: string,
    perspective: string,
    clientActionId: string,
    data: {
      content: string;
      answerStatus: any;
      interactionMode: string;
      baseFieldVersionId: string | null;
      provenance: string;
      structuredData?: any;
      sourceMessageIds?: any;
      sourceArtifactId?: string;
    }
  ) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    return await db.transaction(async (tx) => {
      // 2. Validate Draft is not archived
      const [draft] = await tx.select()
        .from(characterRelationshipDrafts)
        .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

      if (!draft) throw new Error('Draft not found');
      if (draft.archivedAt) throw new Error('Cannot mutate an archived relationship');

      // 2.5. Validate Characters are not archived
      const [firstChar, secondChar] = await Promise.all([
        tx.select().from(characterDrafts).where(eq(characterDrafts.id, draft.firstCharacterDraftId)).limit(1),
        tx.select().from(characterDrafts).where(eq(characterDrafts.id, draft.secondCharacterDraftId)).limit(1)
      ]);
      if (firstChar[0]?.archivedAt || secondChar[0]?.archivedAt) {
        throw new Error('Cannot mutate a relationship when one of the characters is archived');
      }

      // 3. Lock Field (SELECT FOR UPDATE)
      let [field] = await tx.select()
        .from(characterRelationshipDraftFields)
        .where(
          and(
            eq(characterRelationshipDraftFields.relationshipDraftId, draftId),
            eq(characterRelationshipDraftFields.sectionKey, sectionKey),
            eq(characterRelationshipDraftFields.perspective, perspective)
          )
        )
        .for('update'); // Locks the row

      if (!field) {
        // Create field identity if it doesn't exist
        const [newField] = await tx.insert(characterRelationshipDraftFields)
          .values({
            relationshipDraftId: draftId,
            sectionKey,
            perspective: perspective as any
          }).returning();
        field = newField;
      }

      // 4. Idempotency Check
      const [existingVersionByAction] = await tx.select()
        .from(characterRelationshipDraftFieldVersions)
        .where(
           and(
             eq(characterRelationshipDraftFieldVersions.fieldId, field.id),
             eq(characterRelationshipDraftFieldVersions.clientActionId, clientActionId)
           )
        );

      if (existingVersionByAction) {
        return { isNew: false, version: existingVersionByAction };
      }

      // 5. Concurrency Check (baseFieldVersionId)
      const [latestVersion] = await tx.select()
        .from(characterRelationshipDraftFieldVersions)
        .where(eq(characterRelationshipDraftFieldVersions.fieldId, field.id))
        .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt))
        .limit(1);

      if (latestVersion) {
        if (data.baseFieldVersionId !== latestVersion.id) {
           // Base version mismatch! Throw 409
           throw new ConflictError('The field has been updated by another action. Please refresh and try again.');
        }

        // 6. Check if there are actual changes
        const hasChanges = 
          latestVersion.content !== data.content ||
          latestVersion.answerStatus !== data.answerStatus ||
          latestVersion.interactionMode !== data.interactionMode ||
          latestVersion.provenance !== data.provenance;
          // Could also deep compare structuredData if needed

        if (!hasChanges) {
          return { isNew: false, version: latestVersion };
        }
      } else {
         if (data.baseFieldVersionId !== null) {
            throw new ConflictError('Expected null base version but got ' + data.baseFieldVersionId);
         }
      }

      // 7. Insert new append-only version
      const [newVersion] = await tx.insert(characterRelationshipDraftFieldVersions).values({
        fieldId: field.id,
        questionnaireVersion: draft.questionnaireVersion,
        interactionMode: data.interactionMode,
        content: data.content,
        answerStatus: data.answerStatus,
        structuredData: data.structuredData || null,
        provenance: data.provenance,
        sourceMessageIds: data.sourceMessageIds || null,
        sourceArtifactId: data.sourceArtifactId || null,
        baseFieldVersionId: data.baseFieldVersionId,
        clientActionId,
        createdBy: userId
      }).returning();

      // 8. Recalculate progress
      // We must fetch ALL fields for this relationship
      const allFields = await tx.select()
        .from(characterRelationshipDraftFields)
        .where(eq(characterRelationshipDraftFields.relationshipDraftId, draftId));
      
      const allFieldIds = allFields.map(f => f.id);
      
      let allVersions: any[] = [];
      if (allFieldIds.length > 0) {
         allVersions = await tx.select()
          .from(characterRelationshipDraftFieldVersions)
          .where(inArray(characterRelationshipDraftFieldVersions.fieldId, allFieldIds))
          .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));
      }

      const latestVersionsMap: Record<string, any> = {};
      // We need to inject the newly created version into the map since it's the latest for its field
      for (const v of allVersions) {
        if (!latestVersionsMap[v.fieldId]) {
          latestVersionsMap[v.fieldId] = v;
        }
      }
      latestVersionsMap[field.id] = newVersion; // Ensure new version takes precedence

      let completedSections = 0;
      let totalVersionsCount = allVersions.length + (latestVersionsMap[field.id].id === newVersion.id && !allVersions.find(v => v.id === newVersion.id) ? 1 : 0);

      for (const section of RELATIONSHIP_EXPLORATION_V1) {
        let sectionCompleted = false;
        if (section.type === 'shared') {
          const sharedField = allFields.find(f => f.sectionKey === section.key && f.perspective === 'shared');
          if (sharedField && latestVersionsMap[sharedField.id]) {
            const v = latestVersionsMap[sharedField.id];
            if ((v.content && v.content.trim() !== '') || v.interactionMode === 'leave_open') {
              sectionCompleted = true;
            }
          }
        } else {
          const atobField = allFields.find(f => f.sectionKey === section.key && f.perspective === 'a_to_b');
          const btoaField = allFields.find(f => f.sectionKey === section.key && f.perspective === 'b_to_a');
          if (atobField && btoaField && latestVersionsMap[atobField.id] && latestVersionsMap[btoaField.id]) {
            const vAtoB = latestVersionsMap[atobField.id];
            const vBtoA = latestVersionsMap[btoaField.id];
            const atobDone = (vAtoB.content && vAtoB.content.trim() !== '') || vAtoB.interactionMode === 'leave_open';
            const btoaDone = (vBtoA.content && vBtoA.content.trim() !== '') || vBtoA.interactionMode === 'leave_open';
            if (atobDone && btoaDone) {
              sectionCompleted = true;
            }
          }
        }
        if (sectionCompleted) completedSections++;
      }

      let newStatus: 'draft' | 'in_progress' | 'ready_for_next_stage' = 'draft';
      if (totalVersionsCount > 0) newStatus = 'in_progress';
      if (completedSections === 8) newStatus = 'ready_for_next_stage';

      // 9. Update status
      if (draft.status !== newStatus) {
        await tx.update(characterRelationshipDrafts)
          .set({ status: newStatus, updatedAt: new Date() })
          .where(eq(characterRelationshipDrafts.id, draft.id));
      }

      return { isNew: true, version: newVersion, draftStatus: newStatus };
    });
  }
}
