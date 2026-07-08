import { db } from '@/db';
import { characterDrafts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export interface ReorderCommand {
  projectId: string;
  drafts: { id: string; position: number }[];
}

export class ReorderCharacterDraftsUseCase {
  async execute(cmd: ReorderCommand) {
    return await db.transaction(async (tx) => {
      const results = [];
      for (const draft of cmd.drafts) {
        const [updated] = await tx.update(characterDrafts)
          .set({ position: draft.position, updatedAt: new Date() })
          .where(and(
            eq(characterDrafts.id, draft.id),
            eq(characterDrafts.projectId, cmd.projectId)
          ))
          .returning();
        
        if (updated) {
          results.push(updated);
        }
      }
      return results;
    });
  }
}
