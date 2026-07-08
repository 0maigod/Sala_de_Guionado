import { db } from '@/db';
import { characterDrafts, characterDraftAnswers, characterDraftAnswerVersions } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export interface SaveCharacterDraftAnswerCommand {
  projectId: string;
  userId: string;
  draftId: string;
  questionKey: string;
  questionnaireVersion: string;
  content: string;
  status: 'answered_by_user' | 'proposed_by_room' | 'agreed_for_exploration' | 'discarded' | 'needs_review' | 'open';
  interactionMode: string;
  structuredData?: any;
  clientActionId?: string;
  baseAnswerVersionId?: string;
  sourceMessageIds?: string[];
  sourceArtifactId?: string;
  provenance?: string;
}

export class SaveCharacterDraftAnswerUseCase {
  async execute(cmd: SaveCharacterDraftAnswerCommand) {
    return await db.transaction(async (tx) => {
      // 1. Validate draft
      const [draft] = await tx.select().from(characterDrafts)
        .where(and(
          eq(characterDrafts.id, cmd.draftId),
          eq(characterDrafts.projectId, cmd.projectId)
        ));

      if (!draft) {
        throw new Error('Character draft not found or does not belong to this project');
      }

      if (draft.questionnaireVersion !== cmd.questionnaireVersion) {
        throw new Error('Questionnaire version mismatch');
      }

      // 2. Find or create the root character_draft_answers record
      let [answer] = await tx.select().from(characterDraftAnswers)
        .where(and(
          eq(characterDraftAnswers.characterDraftId, cmd.draftId),
          eq(characterDraftAnswers.questionKey, cmd.questionKey)
        ));

      if (!answer) {
        [answer] = await tx.insert(characterDraftAnswers).values({
          characterDraftId: cmd.draftId,
          questionKey: cmd.questionKey,
        }).returning();
      }

      // 3. Optimistic Concurrency check using baseAnswerVersionId
      if (cmd.baseAnswerVersionId) {
        const [latestVersion] = await tx.select().from(characterDraftAnswerVersions)
          .where(eq(characterDraftAnswerVersions.answerId, answer.id))
          .orderBy(desc(characterDraftAnswerVersions.createdAt))
          .limit(1);
          
        if (latestVersion && latestVersion.id !== cmd.baseAnswerVersionId) {
           const error = new Error('Conflict: A newer version of this answer exists.');
           (error as any).status = 409;
           throw error;
        }
      }

      // 4. Check idempotency
      if (cmd.clientActionId) {
        const [existing] = await tx.select().from(characterDraftAnswerVersions)
          .where(and(
            eq(characterDraftAnswerVersions.answerId, answer.id),
            eq(characterDraftAnswerVersions.clientActionId, cmd.clientActionId)
          ));
        if (existing) return existing;
      }

      // 5. Insert the new append-only version
      const [newVersion] = await tx.insert(characterDraftAnswerVersions).values({
        answerId: answer.id,
        questionnaireVersion: cmd.questionnaireVersion,
        interactionMode: cmd.interactionMode,
        content: cmd.content,
        status: cmd.status,
        structuredData: cmd.structuredData || null,
        provenance: cmd.provenance || null,
        sourceMessageIds: cmd.sourceMessageIds || [],
        sourceArtifactId: cmd.sourceArtifactId || null,
        baseAnswerVersionId: cmd.baseAnswerVersionId,
        clientActionId: cmd.clientActionId,
        createdBy: cmd.userId,
      }).returning();

      return newVersion;
    });
  }
}
