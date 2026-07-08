import { db } from '@/db';
import { characterDraftAnswers, characterDraftAnswerVersions } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { SaveCharacterDraftAnswerUseCase } from './SaveCharacterDraftAnswerUseCase';

export class LeaveCharacterDraftQuestionOpenUseCase {
  constructor(private saveUseCase: SaveCharacterDraftAnswerUseCase) {}

  async execute(projectId: string, userId: string, draftId: string, questionKey: string, questionnaireVersion: string) {
    const [answer] = await db.select()
      .from(characterDraftAnswers)
      .where(and(
        eq(characterDraftAnswers.characterDraftId, draftId),
        eq(characterDraftAnswers.questionKey, questionKey)
      ));

    let contentToSave = '';
    let interactionMode = 'manual';
    let baseAnswerVersionId = undefined;

    if (answer) {
      const [latestVersion] = await db.select()
        .from(characterDraftAnswerVersions)
        .where(eq(characterDraftAnswerVersions.answerId, answer.id))
        .orderBy(desc(characterDraftAnswerVersions.createdAt))
        .limit(1);

      if (latestVersion) {
        contentToSave = latestVersion.content;
        interactionMode = latestVersion.interactionMode;
        baseAnswerVersionId = latestVersion.id;
      }
    }

    return await this.saveUseCase.execute({
      projectId,
      userId,
      draftId,
      questionKey,
      questionnaireVersion,
      content: contentToSave,
      status: 'open',
      interactionMode,
      baseAnswerVersionId,
      clientActionId: `leave-open-${Date.now()}`
    });
  }
}
