import { db } from '@/db';
import { 
  narrativeDirectionDrafts, 
  narrativeDirectionDraftFields, 
  narrativeDirectionDraftFieldVersions, 
  narrativeDirectionExplorations, 
  projectMembers,
  narrativeDirectionSelectionEvents
} from '@/db/schema';
import { and, eq, desc, sql, isNull } from 'drizzle-orm';
import crypto from 'crypto';

export class SaveNarrativeDirectionFieldUseCase {
  async execute(
    projectId: string, 
    userId: string, 
    draftId: string, 
    fieldId: string, 
    data: {
      content: string,
      structuredData?: any,
      answerStatus: 'open' | 'proposed_by_room' | 'answered_by_user' | 'agreed_for_exploration' | 'needs_review' | 'discarded',
      interactionMode: 'manual' | 'propose' | 'collaborate' | 'skip' | 'leave_open' | 'apply_candidate',
      provenance: 'user' | 'vonclo' | 'specialist' | 'combined' | 'migration' | 'unknown',
      baseFieldVersionId?: string | null,
    },
    clientActionId: string
  ) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [draft] = await db.select().from(narrativeDirectionDrafts).where(and(eq(narrativeDirectionDrafts.id, draftId), eq(narrativeDirectionDrafts.projectId, projectId)));
    if (!draft) throw new Error("Draft not found");
    if (draft.archivedAt) throw new Error("Cannot edit an archived draft");

    const [field] = await db.select().from(narrativeDirectionDraftFields).where(and(eq(narrativeDirectionDraftFields.id, fieldId), eq(narrativeDirectionDraftFields.directionDraftId, draftId)));
    if (!field) throw new Error("Field not found in this draft");

    return await db.transaction(async (tx) => {
      // Idempotency check
      const [existingAction] = await tx.select().from(narrativeDirectionDraftFieldVersions).where(and(eq(narrativeDirectionDraftFieldVersions.fieldId, fieldId), eq(narrativeDirectionDraftFieldVersions.clientActionId, clientActionId)));
      if (existingAction) return existingAction;

      // Lock the field for OCC
      const [lockedField] = await tx.execute<{ id: string }>(
        sql`SELECT id FROM narrative_direction_draft_fields WHERE id = ${fieldId} FOR UPDATE`
      );
      if (!lockedField) throw new Error("Failed to lock field");

      // Get latest version
      const [latestVersion] = await tx.select()
        .from(narrativeDirectionDraftFieldVersions)
        .where(eq(narrativeDirectionDraftFieldVersions.fieldId, fieldId))
        .orderBy(desc(narrativeDirectionDraftFieldVersions.createdAt))
        .limit(1);

      // Compare baseVersionId
      if (latestVersion && data.baseFieldVersionId !== latestVersion.id) {
        throw new Error("HTTP 409: Conflict - baseFieldVersionId is outdated");
      }
      if (!latestVersion && data.baseFieldVersionId) {
        throw new Error("HTTP 409: Conflict - baseFieldVersionId provided but no previous version exists");
      }

      // Insert new version
      const [newVersion] = await tx.insert(narrativeDirectionDraftFieldVersions).values({
        id: crypto.randomUUID(),
        fieldId,
        baseFieldVersionId: data.baseFieldVersionId || null,
        content: data.content,
        structuredData: data.structuredData || null,
        answerStatus: data.answerStatus,
        interactionMode: data.interactionMode,
        provenance: data.provenance,
        clientActionId,
        createdBy: userId,
      }).returning();

      // Recalculate Draft status
      const allFields = await tx.select().from(narrativeDirectionDraftFields).where(eq(narrativeDirectionDraftFields.directionDraftId, draftId));
      let closedCount = 0;
      let hasProposed = false;

      for (const f of allFields) {
        const [v] = await tx.select()
          .from(narrativeDirectionDraftFieldVersions)
          .where(eq(narrativeDirectionDraftFieldVersions.fieldId, f.id))
          .orderBy(desc(narrativeDirectionDraftFieldVersions.createdAt))
          .limit(1);

        if (v) {
          if (v.answerStatus === 'agreed_for_exploration' || (v.answerStatus === 'open' && v.interactionMode === 'leave_open')) {
            closedCount++;
          }
          if (v.answerStatus === 'proposed_by_room' || v.answerStatus === 'needs_review') {
            hasProposed = true;
          }
        }
      }

      const newDraftStatus = closedCount === 8 ? 'ready_for_comparison' : (hasProposed ? 'in_progress' : 'in_progress');
      
      await tx.update(narrativeDirectionDrafts)
        .set({ status: newDraftStatus })
        .where(eq(narrativeDirectionDrafts.id, draftId));

      // Re-evaluate Exploration Status & Selection Invalidations
      const [exploration] = await tx.select().from(narrativeDirectionExplorations).where(eq(narrativeDirectionExplorations.id, draft.explorationId));
      
      let explorationStatus = exploration.status;

      if (exploration.selectedDirectionDraftId === draftId && newDraftStatus !== 'ready_for_comparison') {
        // We edited the selected draft, and it lost 8/8.
        explorationStatus = 'in_progress';
      }

      // Also recalculate ready_for_selection
      // Wait, user said ready_for_selection if ANY draft is 8/8. 
      // It's expensive to check all drafts here, but we can do a quick check.
      if (explorationStatus !== 'direction_selected') {
        const [anyReadyDraft] = await tx.select()
          .from(narrativeDirectionDrafts)
          .where(and(eq(narrativeDirectionDrafts.explorationId, exploration.id), eq(narrativeDirectionDrafts.status, 'ready_for_comparison'), isNull(narrativeDirectionDrafts.archivedAt)))
          .limit(1);
        
        explorationStatus = anyReadyDraft ? 'ready_for_selection' : 'in_progress';
      }

      await tx.update(narrativeDirectionExplorations)
        .set({ status: explorationStatus })
        .where(eq(narrativeDirectionExplorations.id, exploration.id));

      return newVersion;
    });
  }
}
