import { db } from '@/db';
import { narrativeDirectionDrafts, projectMembers } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export class RenameNarrativeDirectionDraftUseCase {
  async execute(projectId: string, userId: string, draftId: string, newTitle: string, newShortPremise?: string) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [draft] = await db.select().from(narrativeDirectionDrafts).where(and(eq(narrativeDirectionDrafts.id, draftId), eq(narrativeDirectionDrafts.projectId, projectId)));
    if (!draft) throw new Error("Draft not found");
    if (draft.archivedAt) throw new Error("Cannot rename archived draft");

    const [updated] = await db.update(narrativeDirectionDrafts)
      .set({ title: newTitle })
      .where(eq(narrativeDirectionDrafts.id, draftId))
      .returning();

    return updated;
  }
}
