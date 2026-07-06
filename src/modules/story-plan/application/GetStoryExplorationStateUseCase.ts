import { db } from '@/db';
import { eq, and } from 'drizzle-orm';
import { storyExplorationSessions, inspirationSources } from '@/db/schema';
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

    return {
      session: {
        id: session.id,
        projectId: session.projectId,
        chatThreadId: session.chatThreadId,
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
      } : null
    };
  }
}
