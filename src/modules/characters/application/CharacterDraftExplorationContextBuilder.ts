import { db } from '@/db';
import { characterDrafts, characterDraftAnswers, characterDraftAnswerVersions, storyExplorationSessions } from '@/db/schema';
import { CHARACTER_EXPLORATION_V1 } from '@/lib/questionnaires/character-exploration-v1';
import { StoryPlanExplorationContextBuilder } from '@/modules/story-plan/application/StoryPlanExplorationContextBuilder';
import { eq, desc, inArray } from 'drizzle-orm';
import crypto from 'crypto';

export class CharacterDraftExplorationContextBuilder {
  private storyPlanBuilder = new StoryPlanExplorationContextBuilder();

  async buildContext(projectId: string, draftId: string, activeQuestionKey?: string) {
    // 1. Fetch Character Draft
    const [draft] = await db.select()
      .from(characterDrafts)
      .where(eq(characterDrafts.id, draftId));

    if (!draft) {
      throw new Error(`Character draft ${draftId} not found`);
    }

    let formattedContext = `=== EXPLORACIÓN DE PERSONAJE: ${draft.provisionalName.toUpperCase()} ===\n`;

    // 2. Fetch Project Story Plan Context (if any)
    const [latestSession] = await db.select()
      .from(storyExplorationSessions)
      .where(eq(storyExplorationSessions.projectId, projectId))
      .orderBy(desc(storyExplorationSessions.createdAt))
      .limit(1);

    if (latestSession) {
      const storyPlanContext = await this.storyPlanBuilder.buildContext(latestSession.id);
      formattedContext += `\n--- CONTEXTO GLOBAL DE LA HISTORIA ---\n`;
      formattedContext += storyPlanContext.formattedContext.replace(/=== DECISIONES DEL CUESTIONARIO ===/g, '--- DECISIONES DEL STORY PLAN ---');
      formattedContext += `\n--------------------------------------\n`;
    }

    // 3. Fetch Character Answers
    const answers = await db.select()
      .from(characterDraftAnswers)
      .where(eq(characterDraftAnswers.characterDraftId, draftId));

    const answerVersionIds: string[] = [];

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

      formattedContext += '\n=== ESTADO DEL PERSONAJE ===\n';

      for (const q of CHARACTER_EXPLORATION_V1) {
        const a = answers.find(ans => ans.questionKey === q.key);
        const latest = a ? latestVersionsMap[a.id] : null;

        formattedContext += `\n[${q.label}]`;

        if (!latest || (latest.status !== 'agreed_for_exploration' && latest.status !== 'answered_by_user')) {
          formattedContext += ` (Abierto / No definido)\n`;
        } else {
          answerVersionIds.push(latest.id);
          formattedContext += `\n${latest.content}\n`;
        }
      }
    } else {
      formattedContext += '\nAún no hay decisiones guardadas para este personaje.\n';
    }

    const hashPayload = JSON.stringify({
      draftId,
      answerVersionIds: answerVersionIds.sort()
    });
    const contextHash = crypto.createHash('sha256').update(hashPayload).digest('hex');

    return {
      draftId,
      questionnaireVersion: draft.questionnaireVersion,
      contextHash,
      answerVersionIds,
      referenceIds: [],
      formattedContext,
      activeQuestionKey
    };
  }
}
