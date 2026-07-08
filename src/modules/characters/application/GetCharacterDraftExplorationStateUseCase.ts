import { db } from '@/db';
import { eq, inArray, desc } from 'drizzle-orm';
import { characterDrafts, characterDraftAnswers, characterDraftAnswerVersions } from '@/db/schema';

export class GetCharacterDraftExplorationStateUseCase {
  async execute(projectId: string, draftId: string) {
    const [draft] = await db.select()
      .from(characterDrafts)
      .where(eq(characterDrafts.id, draftId));

    if (!draft) return null;

    const answers = await db.select()
      .from(characterDraftAnswers)
      .where(eq(characterDraftAnswers.characterDraftId, draft.id));

    const answerMap: Record<string, any> = {};

    if (answers.length > 0) {
      const answerIds = answers.map(a => a.id);
      
      const versions = await db.select()
        .from(characterDraftAnswerVersions)
        .where(inArray(characterDraftAnswerVersions.answerId, answerIds))
        .orderBy(desc(characterDraftAnswerVersions.createdAt));

      const latestVersionsMap: Record<string, any> = {};
      for (const v of versions) {
        if (!latestVersionsMap[v.answerId]) {
          latestVersionsMap[v.answerId] = v;
        }
      }

      for (const a of answers) {
        const latestVersion = latestVersionsMap[a.id];
        if (latestVersion) {
          answerMap[a.questionKey] = {
            id: a.id,
            questionKey: a.questionKey,
            versionId: latestVersion.id,
            content: latestVersion.content,
            status: latestVersion.status,
            interactionMode: latestVersion.interactionMode,
            clientActionId: latestVersion.clientActionId,
            sourceMessageIds: latestVersion.sourceMessageIds,
            structuredData: latestVersion.structuredData,
            provenance: latestVersion.provenance,
            createdAt: latestVersion.createdAt
          };
        }
      }
    }

    return {
      draft,
      answers: answerMap
    };
  }
}
