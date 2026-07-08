import { db } from '@/db';
import { projectMembers } from '@/db/schema/core';
import { narrativeArtifacts } from '@/db/schema/artifacts';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { eq, and, inArray, desc, sql } from 'drizzle-orm';
import { RelationshipCompletionCandidateSchema } from '@/lib/contracts/relationship-candidates';
import { RELATIONSHIP_EXPLORATION_V1 } from '@/lib/questionnaires/relationship-exploration-v1';

export class ApplyRelationshipCompletionCandidateUseCase {
  async execute(
    projectId: string,
    userId: string,
    draftId: string,
    candidateId: string,
    clientActionId: string,
    selectedFields: Array<{
      sectionKey: string;
      perspective: string;
      baseFieldVersionId: string | null;
    }>
  ) {
    if (selectedFields.length === 0) return { success: true };

    // 1. Membership Validation
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    return await db.transaction(async (tx) => {
      // 2. Fetch Draft & Artifact
      const [draft] = await tx.select()
        .from(characterRelationshipDrafts)
        .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

      if (!draft) throw new Error('Draft not found');
      if (draft.archivedAt) throw new Error('Cannot apply candidate to archived relationship');

      const [artifact] = await tx.select()
        .from(narrativeArtifacts)
        .where(
          and(
            eq(narrativeArtifacts.id, candidateId),
            eq(narrativeArtifacts.projectId, projectId),
            eq(narrativeArtifacts.targetId, draftId),
            eq(narrativeArtifacts.artifactType, 'relationship_completion_candidate')
          )
        );

      if (!artifact) throw new Error('Candidate not found');

      const payload = RelationshipCompletionCandidateSchema.parse(artifact.payload);

      // 3. Fetch Fields
      const existingFields = await tx.select()
        .from(characterRelationshipDraftFields)
        .where(eq(characterRelationshipDraftFields.relationshipDraftId, draftId));

      const fieldIdToSectionPerspective: Record<string, { sectionKey: string, perspective: string }> = {};
      const sectionPerspectiveToFieldId: Record<string, string> = {};
      existingFields.forEach(f => {
        fieldIdToSectionPerspective[f.id] = { sectionKey: f.sectionKey, perspective: f.perspective as string };
        sectionPerspectiveToFieldId[`${f.sectionKey}:${f.perspective}`] = f.id;
      });

      // Prepare target fields, creating them if they don't exist yet
      const selectedFieldIds: string[] = [];
      const selectedFieldPayloads: any[] = [];

      for (const sel of selectedFields) {
        let fieldId = sectionPerspectiveToFieldId[`${sel.sectionKey}:${sel.perspective}`];
        if (!fieldId) {
          // Create the field row
          const [newField] = await tx.insert(characterRelationshipDraftFields)
            .values({
               relationshipDraftId: draftId,
               sectionKey: sel.sectionKey,
               perspective: sel.perspective as any
            }).returning({ id: characterRelationshipDraftFields.id });
          fieldId = newField.id;
          sectionPerspectiveToFieldId[`${sel.sectionKey}:${sel.perspective}`] = fieldId;
        }
        
        selectedFieldIds.push(fieldId);
        const payloadField = payload.fields.find(f => f.sectionKey === sel.sectionKey && f.perspective === sel.perspective);
        if (!payloadField) throw new Error(`Field ${sel.sectionKey}:${sel.perspective} not found in candidate`);
        if (payloadField.outcome !== 'proposed' || !payloadField.content) {
          throw new Error(`Cannot apply unresolved field ${sel.sectionKey}:${sel.perspective}`);
        }
        
        selectedFieldPayloads.push({
          fieldId,
          content: payloadField.content,
          baseFieldVersionId: sel.baseFieldVersionId,
          sourceArtifactId: candidateId,
          sourceRunIds: payload.sourceRunIds,
          isPremature: payloadField.isPremature
        });
      }

      // Sort IDs deterministically to avoid deadlocks
      selectedFieldIds.sort();

      // 4. Lock fields and get versions
      // Instead of SELECT FOR UPDATE on fields (which are static), we need to get the latest versions.
      // Drizzle doesn't support complex distinct on with locking easily, so we query versions directly
      const latestVersions = await tx.execute(sql`
        SELECT DISTINCT ON (field_id) 
          id, field_id, client_action_id 
        FROM character_relationship_draft_field_versions 
        WHERE field_id IN (${sql.join(selectedFieldIds.map(id => sql`${id}`), sql`, `)})
        ORDER BY field_id, created_at DESC
      `);

      const latestVersionByFieldId: Record<string, any> = {};
      latestVersions.forEach((r: any) => {
         latestVersionByFieldId[r.field_id] = r;
      });

      // 5. Idempotency Check
      // If all selected fields have the exact same clientActionId as this request, we are already applied.
      let allAlreadyApplied = true;
      for (const fieldId of selectedFieldIds) {
         if (latestVersionByFieldId[fieldId]?.client_action_id !== clientActionId) {
           allAlreadyApplied = false;
           break;
         }
      }
      if (selectedFieldIds.length > 0 && allAlreadyApplied) {
         return { success: true, message: 'Idempotent request, already applied' };
      }

      // 6. Validate baseFieldVersionId (OCC)
      const conflicts: any[] = [];
      for (const p of selectedFieldPayloads) {
        const latestId = latestVersionByFieldId[p.fieldId]?.id || null;
        if (p.baseFieldVersionId !== latestId) {
           conflicts.push({
             fieldId: p.fieldId,
             sectionKey: fieldIdToSectionPerspective[p.fieldId]?.sectionKey || '',
             perspective: fieldIdToSectionPerspective[p.fieldId]?.perspective || '',
             candidateBaseFieldVersionId: p.baseFieldVersionId,
             latestFieldVersionId: latestId
           });
        }
      }

      if (conflicts.length > 0) {
        tx.rollback();
        // Since we explicitly want a structured 409 response, we can throw a special error or return it
        return { 
          success: false, 
          code: 'RELATIONSHIP_COMPLETION_CONFLICT', 
          conflicts 
        };
      }

      // 7. Insert New Versions
      const versionsToInsert = selectedFieldPayloads.map(p => ({
         fieldId: p.fieldId,
         questionnaireVersion: payload.questionnaireVersion,
         interactionMode: 'propose',
         content: p.content,
         answerStatus: 'needs_review' as const,
         structuredData: { isPremature: p.isPremature },
         provenance: payload.agentId === 'VONCLO' ? 'vonclo' : 'specialist',
         sourceArtifactId: p.sourceArtifactId,
         sourceMessageIds: p.sourceRunIds, // Storing run IDs here as they are technically the source
         baseFieldVersionId: p.baseFieldVersionId,
         clientActionId,
         createdBy: userId
      }));

      await tx.insert(characterRelationshipDraftFieldVersions).values(versionsToInsert);

      // 8. Recalculate progress
      // Fetch all fields and latest versions to determine new status
      const allFields = await tx.select().from(characterRelationshipDraftFields).where(eq(characterRelationshipDraftFields.relationshipDraftId, draftId));
      const allFieldIds = allFields.map(f => f.id);
      
      let allVersionsForProgress: any[] = [];
      if (allFieldIds.length > 0) {
         allVersionsForProgress = await tx.select()
           .from(characterRelationshipDraftFieldVersions)
           .where(inArray(characterRelationshipDraftFieldVersions.fieldId, allFieldIds))
           .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));
      }
      
      const latestVersionsMapProg: Record<string, any> = {};
      for (const v of allVersionsForProgress) {
         if (!latestVersionsMapProg[v.fieldId]) {
           latestVersionsMapProg[v.fieldId] = v;
         }
      }
      
      let completedSections = 0;
      let totalVersionsCount = allVersionsForProgress.length;
      
      for (const section of RELATIONSHIP_EXPLORATION_V1) {
        let sectionCompleted = false;
        if (section.type === 'shared') {
          const sharedField = allFields.find(f => f.sectionKey === section.key && f.perspective === 'shared');
          if (sharedField && latestVersionsMapProg[sharedField.id]) {
            const v = latestVersionsMapProg[sharedField.id];
            if ((v.content && v.content.trim() !== '') || v.interactionMode === 'leave_open') {
              sectionCompleted = true;
            }
          }
        } else {
          const atobField = allFields.find(f => f.sectionKey === section.key && f.perspective === 'a_to_b');
          const btoaField = allFields.find(f => f.sectionKey === section.key && f.perspective === 'b_to_a');
          if (atobField && btoaField && latestVersionsMapProg[atobField.id] && latestVersionsMapProg[btoaField.id]) {
            const vAtoB = latestVersionsMapProg[atobField.id];
            const vBtoA = latestVersionsMapProg[btoaField.id];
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

      await tx.update(characterRelationshipDrafts)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(characterRelationshipDrafts.id, draftId));

      return { success: true };
    });
  }
}
