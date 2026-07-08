import { db } from '@/db';
import { eq, isNull, sql } from 'drizzle-orm';
import { 
  storyExplorationSessions, 
  explorationAnswers, 
  explorationAnswerVersions,
  characterDrafts,
  characterDraftAnswers,
  characterDraftAnswerVersions
} from '@/db/schema';

export interface BuildContextCommand {
  projectId: string;
  characterDraftId: string;
  questionKey: string;
  questionnaireVersion: string;
  interactionMode: string;
}

export class CharacterExplorationContextBuilder {
  async execute(cmd: BuildContextCommand) {
    const contextLines: string[] = [];
    contextLines.push('--- STORY PLAN CONTEXT ---');

    // Fetch story plan answers (only agreed or open)
    const [storySession] = await db.select().from(storyExplorationSessions)
      .where(eq(storyExplorationSessions.projectId, cmd.projectId));

    if (storySession) {
      const storyAnswers = await db.select().from(explorationAnswers)
        .where(eq(explorationAnswers.sessionId, storySession.id));
        
      for (const ans of storyAnswers) {
        const [latest] = await db.select().from(explorationAnswerVersions)
          .where(eq(explorationAnswerVersions.answerId, ans.id))
          .orderBy(sql`${explorationAnswerVersions.createdAt} DESC`)
          .limit(1);

        if (latest) {
          const statusStr = latest.status === 'agreed_for_exploration' ? '(HECHO ACORDADO)' : '(PROVISIONAL)';
          contextLines.push(`[${ans.questionKey}] ${statusStr}: ${latest.content}`);
          if (latest.structuredData) {
            contextLines.push(`[${ans.questionKey} METADATA]: ${JSON.stringify(latest.structuredData)}`);
          }
        }
      }
    }

    contextLines.push('\n--- CHARACTER DRAFT CONTEXT ---');
    
    const [draft] = await db.select().from(characterDrafts)
      .where(eq(characterDrafts.id, cmd.characterDraftId));
      
    if (draft) {
      contextLines.push(`Personaje Activo: ${draft.provisionalName}`);
      
      const charAnswers = await db.select().from(characterDraftAnswers)
        .where(eq(characterDraftAnswers.characterDraftId, draft.id));
        
      for (const ans of charAnswers) {
        if (ans.questionKey === cmd.questionKey) continue; // skip the one being edited
        
        const [latest] = await db.select().from(characterDraftAnswerVersions)
          .where(eq(characterDraftAnswerVersions.answerId, ans.id))
          .orderBy(sql`${characterDraftAnswerVersions.createdAt} DESC`)
          .limit(1);

        if (latest) {
          const statusStr = latest.status === 'agreed_for_exploration' ? '(HECHO ACORDADO)' : '(PROVISIONAL)';
          contextLines.push(`[${ans.questionKey}] ${statusStr}: ${latest.content}`);
        }
      }
    }

    contextLines.push('\n--- ACTIVE QUESTION ---');
    contextLines.push(`Estás ayudando al usuario a desarrollar la pregunta: ${cmd.questionKey}`);

    // Fetch other character drafts briefly
    const otherDrafts = await db.select().from(characterDrafts)
      .where(eq(characterDrafts.projectId, cmd.projectId));
      
    const otherNames = otherDrafts.filter(d => d.id !== cmd.characterDraftId).map(d => d.provisionalName);
    if (otherNames.length > 0) {
      contextLines.push('\n--- OTROS PERSONAJES EN EL PROYECTO ---');
      contextLines.push(`(Sólo nombres para evitar contradicciones): ${otherNames.join(', ')}`);
    }

    return {
      systemPrompt: contextLines.join('\n'),
      contextBuilderVersion: '1.0',
      tokenBudget: 4000 // Mock value
    };
  }
}
