import { db } from '@/db';
import { characterDrafts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export class RenameCharacterDraftUseCase {
  async execute(projectId: string, draftId: string, newName: string) {
    if (!newName.trim()) {
      throw new Error('Name cannot be empty');
    }

    const [draft] = await db.update(characterDrafts)
      .set({ provisionalName: newName.trim(), updatedAt: new Date() })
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
