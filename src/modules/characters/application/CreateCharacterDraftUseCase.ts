import { db } from '@/db';
import { characterDrafts, chatThreads, chatMessages } from '@/db/schema';
import { randomUUID } from 'crypto';
import { eq, and, sql } from 'drizzle-orm';
import { QUESTIONNAIRE_VERSION_CHARACTER_V1 } from '@/lib/questionnaires/character-exploration-v1';

export class CreateCharacterDraftUseCase {
  async execute(projectId: string, userId: string): Promise<string> {
    // Determine the next provisional name and position
    const existingDrafts = await db.select()
      .from(characterDrafts)
      .where(eq(characterDrafts.projectId, projectId));
    
    const count = existingDrafts.length + 1;
    const provisionalName = `Personaje sin nombre ${count}`;
    const nextPosition = count;

    // Create a dedicated chat thread for this character draft
    const [thread] = await db.insert(chatThreads).values({
      projectId: projectId,
      userId: userId,
    }).returning();

    // Insert an initial system message to set the context for VONCLO
    await db.insert(chatMessages).values({
      threadId: thread.id,
      clientMessageId: randomUUID(),
      role: 'system',
      content: `CONTEXTO DE EXPLORACIÓN DE PERSONAJE:\nHas sido asignado para asistir en la creación de un personaje borrador llamado "${provisionalName}".\n\nTu objetivo es ayudar al usuario a responder el cuestionario fijo de 4 preguntas (Descripción, Deseos, Arco de transformación y Backstory).\n\nActúa siempre dentro del contexto de este personaje, respeta el Story Plan global (Universo, Género, etc.) y no inventes hechos fantásticos si el registro es realista. Limítate a formular propuestas constructivas para el personaje y no escribas escenas completas.`
    });

    // Create the character draft
    const [draft] = await db.insert(characterDrafts).values({
      projectId,
      chatThreadId: thread.id,
      questionnaireKey: 'character-exploration',
      questionnaireVersion: QUESTIONNAIRE_VERSION_CHARACTER_V1,
      provisionalName,
      status: 'draft',
      position: nextPosition,
      createdBy: userId,
    }).returning();

    return draft.id;
  }
}
