import { db } from '@/db';
import { characterDraftAnswers, characterDraftAnswerVersions } from '@/db/schema';
import { eq, sql, and, desc } from 'drizzle-orm';
import { SaveCharacterDraftAnswerUseCase } from './SaveCharacterDraftAnswerUseCase';

export class AgreeCharacterDraftAnswerUseCase {
  constructor(private saveUseCase: SaveCharacterDraftAnswerUseCase) {}

  async execute(projectId: string, userId: string, draftId: string, questionKey: string, questionnaireVersion: string) {
    // 1. Fetch latest version
    const [answer] = await db.select()
      .from(characterDraftAnswers)
      .where(and(eq(characterDraftAnswers.characterDraftId, draftId), eq(characterDraftAnswers.questionKey, questionKey)));

    if (!answer) throw new Error('Answer not found');

    const [latestVersion] = await db.select()
      .from(characterDraftAnswerVersions)
      .where(eq(characterDraftAnswerVersions.answerId, answer.id))
      .orderBy(desc(characterDraftAnswerVersions.createdAt))
      .limit(1);

    if (!latestVersion) throw new Error('No answer version found');

    // 2. Save a new version with agreed_for_exploration status
    return await this.saveUseCase.execute({
      projectId,
      userId,
      draftId,
      questionKey,
      questionnaireVersion,
      content: latestVersion.content,
      status: 'agreed_for_exploration',
      interactionMode: latestVersion.interactionMode,
      structuredData: latestVersion.structuredData,
      provenance: latestVersion.provenance || undefined,
      sourceMessageIds: latestVersion.sourceMessageIds as string[] | undefined,
      sourceArtifactId: latestVersion.sourceArtifactId || undefined,
      baseAnswerVersionId: latestVersion.id,
      clientActionId: `agree-${Date.now()}`
    });
  }
}
