import { db } from '@/db';
import { characterDrafts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export class ArchiveCharacterDraftUseCase {
  async execute(projectId: string, draftId: string) {
    const [draft] = await db.update(characterDrafts)
      .set({ archivedAt: new Date(), status: 'archived', updatedAt: new Date() })
      .where(and(
        eq(characterDrafts.id, draftId),
        eq(characterDrafts.projectId, projectId)
      ))
      .returning();

    if (!draft) {
      throw new Error('Character draft not found');
    }

    return draft;
  }
}
