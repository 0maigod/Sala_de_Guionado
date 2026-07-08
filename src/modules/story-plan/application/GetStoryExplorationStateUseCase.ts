import { db } from '@/db';
import { eq, and, desc, inArray } from 'drizzle-orm';
import { storyExplorationSessions, inspirationSources, explorationAnswers, explorationAnswerVersions } from '@/db/schema';
import { StoryExplorationState } from '../domain/StoryPlanContracts';

export class GetStoryExplorationStateUseCase {
  async execute(projectId: string): Promise<StoryExplorationState> {
    // For MVP, we fetch the one active exploration
    const sessions = await db.select()
      .from(storyExplorationSessions)
      .where(and(
        eq(storyExplorationSessions.projectId, projectId),
        eq(storyExplorationSessions.status, 'active')
      ))
      .limit(1);

    if (sessions.length === 0) {
      return { session: null, inspiration: null };
    }

    const session = sessions[0];

    const inspirations = await db.select()
      .from(inspirationSources)
      .where(eq(inspirationSources.sessionId, session.id))
      .limit(1);

    const inspiration = inspirations.length > 0 ? inspirations[0] : null;

    // Fetch answers
    const answers = await db.select()
      .from(explorationAnswers)
      .where(eq(explorationAnswers.sessionId, session.id));

    const answerMap: Record<string, any> = {};

    if (answers.length > 0) {
      const answerIds = answers.map(a => a.id);
      // Fetch all versions for these answers, but we only want the latest one per answer
      // For simplicity in SQLite/Postgres without complex window functions in Drizzle, we fetch all and sort in memory or order by and group.
      const versions = await db.select()
        .from(explorationAnswerVersions)
        .where(inArray(explorationAnswerVersions.answerId, answerIds))
        .orderBy(desc(explorationAnswerVersions.createdAt));

      // Pick the first version (latest) for each answerId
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
            createdAt: latestVersion.createdAt
          };
        }
      }
    }

    return {
      session: {
        id: session.id,
        projectId: session.projectId,
        chatThreadId: session.chatThreadId,
        questionnaireVersion: session.questionnaireVersion,
        status: session.status as any,
        createdBy: session.createdBy,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      },
      inspiration: inspiration ? {
        id: inspiration.id,
        sessionId: inspiration.sessionId,
        sourceType: inspiration.sourceType as any,
        originalText: inspiration.originalText,
        sourceUrl: inspiration.sourceUrl,
        attachmentReference: inspiration.attachmentReference,
        createdAt: inspiration.createdAt,
      } : null,
      answers: answerMap
    };
  }
}
