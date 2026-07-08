import { db } from '@/db';
import { storyExplorationSessions, explorationAnswers, explorationAnswerVersions, inspirationSources } from '@/db/schema';
import { STORY_PLAN_EXPLORATION_V1 } from '@/lib/questionnaires/story-plan-v1';
import { STORY_PLAN_EXPLORATION_V2, QUESTIONNAIRE_VERSION_V2, realityRegisterLabels, RealityRegister } from '@/lib/questionnaires/story-plan-v2';
import { StoryPlanExplorationPromptPolicy } from '@/modules/chat/application/StoryPlanExplorationPromptPolicy';
import { eq, desc, inArray, and } from 'drizzle-orm';
import crypto from 'crypto';

export interface ExplorationContextSnapshot {
  sessionId: string;
  questionnaireVersion: string;
  contextHash: string;
  answerVersionIds: string[];
  referenceIds: string[]; // for the inspiration source if used
  formattedContext: string;
  activeQuestionKey?: string;
  activeQuestionState?: {
    isPremature: boolean;
    missingPrerequisites: string[];
  };
}

export class StoryPlanExplorationContextBuilder {
  async buildContext(sessionId: string, activeQuestionKey?: string): Promise<ExplorationContextSnapshot> {
    // 1. Fetch Session
    const [session] = await db.select()
      .from(storyExplorationSessions)
      .where(eq(storyExplorationSessions.id, sessionId));

    if (!session) {
      throw new Error(`Session ${sessionId} not found for Context Builder`);
    }

    // 2. Fetch Inspiration Seed (References)
    const inspirations = await db.select()
      .from(inspirationSources)
      .where(eq(inspirationSources.sessionId, sessionId))
      .limit(1);
    
    const seed = inspirations[0];
    const referenceIds = seed ? [seed.id] : [];
    
    let formattedContext = '=== CONTEXTO DEL PROYECTO (SEMILLA) ===\n';
    if (seed) {
      if (seed.sourceType === 'idea') {
        formattedContext += `Origen: Idea del autor.\nSemilla: ${seed.originalText}\n`;
      } else {
        formattedContext += `Origen: ${seed.sourceType}.\nURL/Ref: ${seed.sourceUrl || seed.attachmentReference}\n`;
        if (seed.originalText) {
          formattedContext += `Texto Extraído/Original: ${seed.originalText}\n`;
        }
      }
    } else {
      formattedContext += 'Sin semilla definida.\n';
    }

    // 3. Fetch Answers
    const answers = await db.select()
      .from(explorationAnswers)
      .where(eq(explorationAnswers.sessionId, sessionId));

    const answerVersionIds: string[] = [];
    const availableFields: Record<string, any> = {};

    if (answers.length > 0) {
      const answerIds = answers.map(a => a.id);
      
      // Fetch versions
      const versions = await db.select()
        .from(explorationAnswerVersions)
        .where(inArray(explorationAnswerVersions.answerId, answerIds))
        .orderBy(desc(explorationAnswerVersions.createdAt));

      // Group by answerId to get latest
      const latestVersionsMap: Record<string, any> = {};
      for (const v of versions) {
        if (!latestVersionsMap[v.answerId]) {
          latestVersionsMap[v.answerId] = v;
        }
      }

      // 4. Format Included Answers
      formattedContext += '\n=== DECISIONES DEL CUESTIONARIO ===\n';
      let hasAnswers = false;

      const currentQuestionnaire = session.questionnaireVersion === QUESTIONNAIRE_VERSION_V2 ? STORY_PLAN_EXPLORATION_V2 : STORY_PLAN_EXPLORATION_V1;

      for (const q of currentQuestionnaire) {
        const a = answers.find(ans => ans.questionKey === q.key);
        const latest = a ? latestVersionsMap[a.id] : null;

        if (latest && (latest.status === 'agreed_for_exploration' || latest.status === 'answered_by_user')) {
          availableFields[q.key] = latest;
        }

        formattedContext += `\n[Sección: ${q.key.toUpperCase()}]`;

        if (!latest || (latest.status !== 'agreed_for_exploration' && latest.status !== 'answered_by_user')) {
          formattedContext += ` (Abierto / No definido)\n`;
          // If Universe has a reality register but no content
          if (q.key === 'universe' && latest?.structuredData?.realityRegister && latest.structuredData.realityRegister !== 'undefined') {
            formattedContext += `Registro de Realidad: ${realityRegisterLabels[latest.structuredData.realityRegister as RealityRegister] || latest.structuredData.realityRegister}\n`;
            formattedContext += `(Aún no hay texto descriptivo)\n`;
          }
        } else {
          hasAnswers = true;
          answerVersionIds.push(latest.id);
          
          if (latest.status === 'answered_by_user') {
            formattedContext += ` (Borrador provisional del autor)\n`;
          } else {
            formattedContext += ` (Acordado para esta exploración)\n`;
          }

          if (q.key === 'universe' && latest?.structuredData?.realityRegister && latest.structuredData.realityRegister !== 'undefined') {
            formattedContext += `Registro de Realidad: ${realityRegisterLabels[latest.structuredData.realityRegister as RealityRegister] || latest.structuredData.realityRegister}\n`;
          }
          
          formattedContext += `${latest.content}\n`;
        }
      }

      if (!hasAnswers) {
        formattedContext += '\nAún no se han tomado decisiones o guardado borradores en el cuestionario.\n';
      }
    }

    formattedContext += '\n\n' + StoryPlanExplorationPromptPolicy.getCorePromptDirectives();

    // 5. Generate Hash
    const hashPayload = JSON.stringify({
      sessionId,
      answerVersionIds: answerVersionIds.sort(),
      referenceIds: referenceIds.sort()
    });
    const contextHash = crypto.createHash('sha256').update(hashPayload).digest('hex');

    let activeQuestionState;
    if (activeQuestionKey) {
      activeQuestionState = StoryPlanExplorationPromptPolicy.checkPrerequisites(activeQuestionKey, availableFields || {});
    }

    return {
      sessionId,
      questionnaireVersion: session.questionnaireVersion,
      contextHash,
      answerVersionIds,
      referenceIds,
      formattedContext,
      activeQuestionState
    };
  }
}
