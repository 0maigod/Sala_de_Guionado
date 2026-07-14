import { db } from '@/db';
import { narrativeDirectionDrafts, narrativeDirectionExplorations, projectMembers } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export class ArchiveRestoreNarrativeDirectionDraftUseCase {
  async execute(projectId: string, userId: string, draftId: string, action: 'archive' | 'restore') {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [draft] = await db.select().from(narrativeDirectionDrafts).where(and(eq(narrativeDirectionDrafts.id, draftId), eq(narrativeDirectionDrafts.projectId, projectId)));
    if (!draft) throw new Error("Draft not found");

    if (action === 'archive' && draft.archivedAt) throw new Error("Draft already archived");
    if (action === 'restore' && !draft.archivedAt) throw new Error("Draft not archived");

    if (action === 'archive') {
      const [exploration] = await db.select().from(narrativeDirectionExplorations).where(eq(narrativeDirectionExplorations.id, draft.explorationId));
      if (exploration && exploration.selectedDirectionDraftId === draftId) {
        throw new Error("Cannot archive the currently selected direction. Please deselect it first.");
      }
    }

    const archivedAt = action === 'archive' ? new Date() : null;

    const [updated] = await db.update(narrativeDirectionDrafts)
      .set({ archivedAt })
      .where(eq(narrativeDirectionDrafts.id, draftId))
      .returning();

    return updated;
  }
}
