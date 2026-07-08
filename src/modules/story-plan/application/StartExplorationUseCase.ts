import { db } from '@/db';
import { eq, and } from 'drizzle-orm';
import { storyExplorationSessions, inspirationSources, chatThreads, chatMessages } from '@/db/schema';
import { randomUUID } from 'crypto';
import { StartExplorationRequest, StoryExplorationState } from '../domain/StoryPlanContracts';

export class StartExplorationUseCase {
  async execute(request: StartExplorationRequest): Promise<StoryExplorationState> {
    // 1. Pause any currently active exploration for this project.
    // In MVP, only one active exploration per project is allowed.
    await db.update(storyExplorationSessions)
      .set({ status: 'paused' })
      .where(and(
        eq(storyExplorationSessions.projectId, request.projectId),
        eq(storyExplorationSessions.status, 'active')
      ));

    // 2. Create a new chat thread for this exploration.
    const [thread] = await db.insert(chatThreads).values({
      projectId: request.projectId,
      userId: request.userId,
      // Assign an AI Showrunner role context if needed. 
    }).returning();

    // 3. Create the exploration session
    const [session] = await db.insert(storyExplorationSessions).values({
      projectId: request.projectId,
      chatThreadId: thread.id,
      createdBy: request.userId,
      questionnaireKey: 'story-plan-exploration',
      questionnaireVersion: 'v2',
      status: 'active',
    }).returning();

    // 4. Create the inspiration source
    const [inspiration] = await db.insert(inspirationSources).values({
      sessionId: session.id,
      sourceType: request.sourceType,
      originalText: request.originalText,
      sourceUrl: request.sourceUrl,
      attachmentReference: request.attachmentReference,
    }).returning();

    // 5. Inject the seed into the chat thread as a system context message
    let seedContent = '';
    if (request.originalText) seedContent += `Texto original:\n${request.originalText}\n`;
    if (request.sourceUrl) seedContent += `Enlace de referencia: ${request.sourceUrl}\n`;
    
    if (seedContent.trim()) {
      await db.insert(chatMessages).values({
        threadId: thread.id,
        clientMessageId: randomUUID(),
        role: 'system',
        content: `CONTEXTO INICIAL DEL PROYECTO (SEMILLA):\nEl usuario ha iniciado un nuevo proyecto basado en el origen "${request.sourceType}".\n\n${seedContent}\nPor favor asiste al usuario para desarrollar esta idea respondiendo el cuestionario de exploración. Sé proactivo, hazle preguntas y sugiere respuestas concretas para ir avanzando en la historia.`
      });
    }

    // The system now expects the next message from the UI to be sent to this threadId,
    // which by default will route to VONCLO as per ADR-0024.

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
      inspiration: {
        id: inspiration.id,
        sessionId: inspiration.sessionId,
        sourceType: inspiration.sourceType as any,
        originalText: inspiration.originalText,
        sourceUrl: inspiration.sourceUrl,
        attachmentReference: inspiration.attachmentReference,
        createdAt: inspiration.createdAt,
      }
    };
  }
}
