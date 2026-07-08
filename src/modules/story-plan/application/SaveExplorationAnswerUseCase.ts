import { db } from '@/db';
import { storyExplorationSessions, explorationAnswers, explorationAnswerVersions } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export interface SaveExplorationAnswerCommand {
  projectId: string;
  userId: string;
  sessionId: string;
  questionKey: string;
  questionnaireVersion: string;
  content: string;
  status: 'answered_by_user' | 'proposed_by_room' | 'agreed_for_exploration' | 'discarded' | 'needs_review' | 'open';
  interactionMode: 'manual' | 'propose' | 'collaborate' | 'skip';
  structuredData?: any;
  clientActionId?: string;
  baseAnswerVersionId?: string;
  sourceMessageIds?: string[];
}

export class SaveExplorationAnswerUseCase {
  async execute(cmd: SaveExplorationAnswerCommand) {
    return await db.transaction(async (tx) => {
      // 1. Validate session
      const [session] = await tx.select().from(storyExplorationSessions)
        .where(and(
          eq(storyExplorationSessions.id, cmd.sessionId),
          eq(storyExplorationSessions.projectId, cmd.projectId)
        ));

      if (!session) {
        throw new Error('Exploration session not found or does not belong to this project');
      }

      if (session.status !== 'active') {
        throw new Error('Exploration session is not active');
      }

      if (session.questionnaireVersion !== cmd.questionnaireVersion) {
        throw new Error('Questionnaire version mismatch');
      }

      // 2. Find or create the root exploration_answers record
      let [answer] = await tx.select().from(explorationAnswers)
        .where(and(
          eq(explorationAnswers.sessionId, cmd.sessionId),
          eq(explorationAnswers.questionKey, cmd.questionKey)
        ));

      if (!answer) {
        [answer] = await tx.insert(explorationAnswers).values({
          sessionId: cmd.sessionId,
          questionKey: cmd.questionKey,
        }).returning();
      }

      // 3. Optimistic Concurrency check using baseAnswerVersionId
      if (cmd.baseAnswerVersionId) {
        const [latestVersion] = await tx.select().from(explorationAnswerVersions)
          .where(eq(explorationAnswerVersions.answerId, answer.id))
          .orderBy(desc(explorationAnswerVersions.createdAt))
          .limit(1);
          
        if (latestVersion && latestVersion.id !== cmd.baseAnswerVersionId) {
           const error = new Error('Conflict: A newer version of this answer exists.');
           (error as any).status = 409;
           throw error;
        }
      }

      // 4. Check idempotency
      if (cmd.clientActionId) {
        const [existing] = await tx.select().from(explorationAnswerVersions)
          .where(and(
            eq(explorationAnswerVersions.answerId, answer.id),
            eq(explorationAnswerVersions.clientActionId, cmd.clientActionId)
          ));
        if (existing) return existing;
      }

      // 5. Insert the new append-only version
      const [newVersion] = await tx.insert(explorationAnswerVersions).values({
        answerId: answer.id,
        content: cmd.content,
        status: cmd.status,
        interactionMode: cmd.interactionMode,
        clientActionId: cmd.clientActionId,
        baseAnswerVersionId: cmd.baseAnswerVersionId,
        sourceMessageIds: cmd.sourceMessageIds || [],
        structuredData: cmd.structuredData || null,
      }).returning();

      return newVersion;
    });
  }
}
