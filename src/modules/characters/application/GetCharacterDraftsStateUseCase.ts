import { db } from '@/db';
import { eq, and, isNull, asc, sql } from 'drizzle-orm';
import { characterDrafts, characterDraftAnswers, characterDraftAnswerVersions } from '@/db/schema';

export class GetCharacterDraftsStateUseCase {
  async execute(projectId: string) {
    const drafts = await db.select()
      .from(characterDrafts)
      .where(
        and(
          eq(characterDrafts.projectId, projectId),
          isNull(characterDrafts.archivedAt)
        )
      )
      .orderBy(asc(characterDrafts.position));
      
    // Calculate progress for each draft
    const draftsWithProgress = await Promise.all(drafts.map(async (draft) => {
      const answers = await db.select()
        .from(characterDraftAnswers)
        .where(eq(characterDraftAnswers.characterDraftId, draft.id));
        
      let completedCount = 0;
      
      for (const ans of answers) {
        // Fetch latest version
        const [latestVersion] = await db.select()
          .from(characterDraftAnswerVersions)
          .where(eq(characterDraftAnswerVersions.answerId, ans.id))
          .orderBy(sql`${characterDraftAnswerVersions.createdAt} DESC`)
          .limit(1);
          
        if (latestVersion && (latestVersion.status === 'agreed_for_exploration' || latestVersion.status === 'open')) {
          completedCount++;
        }
      }
      
      return {
        ...draft,
        progress: completedCount,
        totalQuestions: 4
      };
    }));

    return draftsWithProgress;
  }
}
