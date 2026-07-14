import { db } from '@/db';
import { narrativeDirectionExplorations, narrativeDirectionDrafts, narrativeDirectionDraftFields, narrativeDirectionDraftFieldVersions, narrativeDirectionSelectionEvents, projectMembers } from '@/db/schema';
import { and, eq, desc, isNull } from 'drizzle-orm';
import crypto from 'crypto';

export class SelectNarrativeDirectionForNextStageUseCase {
  async execute(projectId: string, userId: string, explorationId: string, draftId: string, clientActionId: string) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [exploration] = await db.select().from(narrativeDirectionExplorations).where(and(eq(narrativeDirectionExplorations.id, explorationId), eq(narrativeDirectionExplorations.projectId, projectId)));
    if (!exploration) throw new Error("Exploration not found");
    if (exploration.archivedAt) throw new Error("Exploration is archived");

    const [draft] = await db.select().from(narrativeDirectionDrafts).where(and(eq(narrativeDirectionDrafts.id, draftId), eq(narrativeDirectionDrafts.explorationId, explorationId)));
    if (!draft) throw new Error("Draft not found or does not belong to exploration");
    if (draft.archivedAt) throw new Error("Cannot select an archived draft");
    if (draft.status !== 'ready_for_comparison') throw new Error("Draft is not ready for comparison");

    // Validate progress is 8/8
    const fields = await db.select().from(narrativeDirectionDraftFields).where(eq(narrativeDirectionDraftFields.directionDraftId, draftId));
    
    let closedCount = 0;
    for (const field of fields) {
      const [latestVersion] = await db.select()
        .from(narrativeDirectionDraftFieldVersions)
        .where(eq(narrativeDirectionDraftFieldVersions.fieldId, field.id))
        .orderBy(desc(narrativeDirectionDraftFieldVersions.createdAt))
        .limit(1);

      if (latestVersion) {
        if (latestVersion.answerStatus === 'agreed_for_exploration' || (latestVersion.answerStatus === 'open' && latestVersion.interactionMode === 'leave_open')) {
          closedCount++;
        }
      }
    }

    if (closedCount < 8) {
      throw new Error(`Cannot select draft. Only ${closedCount}/8 fields are closed.`);
    }

    return await db.transaction(async (tx) => {
      // Check idempotency for event
      const [existingEvent] = await tx.select().from(narrativeDirectionSelectionEvents).where(and(eq(narrativeDirectionSelectionEvents.explorationId, explorationId), eq(narrativeDirectionSelectionEvents.clientActionId, clientActionId)));
      if (existingEvent) {
        return exploration; // Idempotent success
      }

      const previousDirectionDraftId = exploration.selectedDirectionDraftId;

      // Insert event
      await tx.insert(narrativeDirectionSelectionEvents).values({
        id: crypto.randomUUID(),
        explorationId,
        previousDirectionDraftId,
        selectedDirectionDraftId: draftId,
        clientActionId,
        createdBy: userId,
      });

      // Mark exploration as direction_selected
      const [updatedExploration] = await tx.update(narrativeDirectionExplorations)
        .set({ 
          selectedDirectionDraftId: draftId,
          status: 'direction_selected'
        })
        .where(eq(narrativeDirectionExplorations.id, explorationId))
        .returning();

      return updatedExploration;
    });
  }
}
