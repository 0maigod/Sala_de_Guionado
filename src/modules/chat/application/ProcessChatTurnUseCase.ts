import { db } from '@/db';
import { chatThreads, chatMessages, chatTurns, projects, projectMembers, chatArtifacts, revisions } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { ChatStreamEvent } from '../contracts/events';
import { ChatTurnIntent } from '../domain/types';
import { ContextBuilder } from './ContextBuilder';
import { HybridIntentClassifier } from './HybridIntentClassifier';
import { MultiAgentWorkflowEngine } from './MultiAgentWorkflowEngine';
import { StoryPlanExplorationContextBuilder } from '../../story-plan/application/StoryPlanExplorationContextBuilder';
import { CharacterDraftExplorationContextBuilder } from '../../characters/application/CharacterDraftExplorationContextBuilder';

export class ProcessChatTurnUseCase {
  private contextBuilder = new ContextBuilder();
  private explorationContextBuilder = new StoryPlanExplorationContextBuilder();
  private characterContextBuilder = new CharacterDraftExplorationContextBuilder();
  private classifier = new HybridIntentClassifier();
  private workflowEngine = new MultiAgentWorkflowEngine();

  async *executeStream(params: {
    projectId: string;
    userId: string;
    content: string;
    clientMessageId: string;
    threadId?: string;
    explicitIntent?: ChatTurnIntent;
    idempotencyKey: string;
    signal?: AbortSignal;
    agentIds?: string[];
    explorationContext?: any;
  }): AsyncGenerator<ChatStreamEvent, void, unknown> {
    
    // 1. Verify membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, params.projectId), eq(projectMembers.userId, params.userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    let threadId = params.threadId;
    let turnId: string = '';
    let baseRevisionId: string = '';
    let messageId: string = '';

    let isIdempotentHit = false;
    let idempotentStatus = '';

    // 2. Short TX: Persist message & start turn
    await db.transaction(async (tx) => {
      const [project] = await tx.select().from(projects).where(eq(projects.id, params.projectId));
      
      if (project?.currentRevisionId) {
        baseRevisionId = project.currentRevisionId;
      } else {
        // Fallback: buscar la primera revisión del proyecto
        const [firstRev] = await tx.select().from(revisions).where(eq(revisions.projectId, params.projectId)).limit(1);
        if (firstRev) {
          baseRevisionId = firstRev.id;
        } else {
          // Si no hay ninguna, creamos una revisión dummy (MVP)
          const [newRev] = await tx.insert(revisions).values({
            projectId: params.projectId,
            revisionNumber: 1,
            authorId: params.userId,
            reason: 'Initial Auto Revision'
          }).returning();
          baseRevisionId = newRev.id;
          
          await tx.update(projects).set({ currentRevisionId: baseRevisionId }).where(eq(projects.id, params.projectId));
        }
      }

      if (!threadId) {
        const [thread] = await tx.insert(chatThreads).values({
          projectId: params.projectId,
          userId: params.userId,
        }).returning();
        threadId = thread.id;
      }

      const existingMessage = await tx.select().from(chatMessages)
        .where(and(eq(chatMessages.threadId, threadId), eq(chatMessages.clientMessageId, params.clientMessageId)))
        .limit(1);

      if (existingMessage.length > 0) {
        if (existingMessage[0].content !== params.content) {
          throw new Error('Idempotency collision: same clientMessageId with different content');
        }
        messageId = existingMessage[0].id;
        turnId = existingMessage[0].turnId || '';
        isIdempotentHit = true;

        if (turnId) {
          const [existingTurn] = await tx.select().from(chatTurns).where(eq(chatTurns.id, turnId));
          if (existingTurn) {
            idempotentStatus = existingTurn.status;
          }
        }
      } else {
        const [msg] = await tx.insert(chatMessages).values({
          threadId: threadId!,
          clientMessageId: params.clientMessageId,
          role: 'user',
          content: params.content,
        }).returning();
        messageId = msg.id;
      }
    });

    if (isIdempotentHit && (idempotentStatus === 'completed' || idempotentStatus === 'in_progress')) {
      return; // Already processed or processing
    }

    if (params.signal?.aborted) {
      return;
    }

    // 3. Classify Intent
    const classification = await this.classifier.classify(params.content, params.explicitIntent, params.signal);

    // Fetch chat history for context
    const threadMessages = await db.select()
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId!))
      .orderBy(chatMessages.createdAt);

    const formattedMessages = threadMessages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // 4. Build Context
    let explorationContextData: any = null;
    if (params.explorationContext) {
      if (params.explorationContext.sessionId) {
        explorationContextData = await this.explorationContextBuilder.buildContext(params.explorationContext.sessionId, params.explorationContext.activeQuestionKey);
      } else if (params.explorationContext.contextKey) {
        // Character Draft contextKey passed from WritersRoomChat
        explorationContextData = await this.characterContextBuilder.buildContext(params.projectId, params.explorationContext.contextKey, params.explorationContext.activeQuestionKey);
      } else {
        explorationContextData = { ...params.explorationContext };
      }
      explorationContextData.activeQuestionKey = params.explorationContext.activeQuestionKey;
      explorationContextData.activeQuestionLabel = params.explorationContext.activeQuestionLabel;
      explorationContextData.interactionMode = params.explorationContext.interactionMode;
    }

    const context = await this.contextBuilder.build({
      projectId: params.projectId,
      baseRevisionId,
      recentMessages: formattedMessages.length > 0 ? formattedMessages : [{ role: 'user', content: params.content }],
    });
    (context as any).threadId = threadId;
    if (explorationContextData) {
      (context as any).explorationContextData = explorationContextData;
    }

    // 5. Short TX: Update turn
    await db.transaction(async (tx) => {
      const [turn] = await tx.insert(chatTurns).values({
        messageId: messageId,
        baseRevisionId,
        intent: classification.intent,
        intentSource: classification.intentSource as any,
        intentConfidence: classification.confidence,
        workflowType: 'standard',
        contextHash: context.contextHash,
        idempotencyKey: params.idempotencyKey,
        status: 'in_progress'
      }).returning();
      turnId = turn.id;

      await tx.update(chatMessages).set({ turnId: turn.id }).where(eq(chatMessages.id, messageId));
    });

    yield { type: 'turn.started', turnId };

    // 6. Execute Workflow
    let finalError: Error | null = null;
    let isCancelled = false;
    let fullText = '';
    const artifactsCreated: any[] = [];

    try {
      const workflowStream = this.workflowEngine.executeWorkflow(
        classification.intent,
        context,
        params.content,
        params.userId,
        params.agentIds,
        params.signal
      );

      for await (const event of workflowStream) {
        if (params.signal?.aborted) {
          isCancelled = true;
          throw new Error('Aborted by user');
        }
        
        if (event.type === 'text.delta') {
          fullText += event.text;
        }
        if (event.type === 'artifact.created') {
          artifactsCreated.push(event);
        }
        yield event;
      }
    } catch (error: any) {
      if (params.signal?.aborted) {
        isCancelled = true;
      } else {
        finalError = error;
        
        let errorMessage = error.message;
        let technicalDetails = undefined;

        if (error.name === 'GovernancePipelineError') {
           errorMessage = `Fallo en el pipeline de gobernanza: ${error.message}`;
           technicalDetails = {
             code: error.code,
             detail: error.detail,
             constraint: error.constraint,
             table: error.table
           };
        } else if (error.message && error.message.includes('relation')) {
           errorMessage = 'Error de base de datos.';
        }

        yield { type: 'turn.failed', turnId, error: errorMessage, technicalDetails };
      }
    }

    if (isCancelled) {
      yield { type: 'turn.cancelled', turnId };
    }


    // 7. Short TX: Persist final assistant message and turn status
    await db.transaction(async (tx) => {
      const status = isCancelled ? 'cancelled' : (finalError ? 'failed' : 'completed');
      
      await tx.update(chatTurns).set({
        status,
        errorInfo: finalError ? { message: finalError.message } : null,
        cancellationInfo: isCancelled ? { reason: 'client_disconnected' } : null,
      }).where(eq(chatTurns.id, turnId));

      if (!finalError && !isCancelled && fullText) {
        await tx.insert(chatMessages).values({
          threadId: threadId!,
          clientMessageId: `ast-${params.clientMessageId}`,
          turnId: turnId,
          role: 'assistant',
          content: fullText,
        });
      }

      for (const artifact of artifactsCreated) {
        await tx.insert(chatArtifacts).values({
          turnId,
          artifactType: artifact.artifactType,
          changeRequestId: artifact.artifactType === 'change_request' ? artifact.artifactId : null,
          impactReportId: artifact.artifactType === 'impact_report' ? artifact.artifactId : null,
          changeProposalId: artifact.artifactType === 'change_proposal' ? artifact.artifactId : null,
          proposalEvaluationId: artifact.artifactType === 'proposal_evaluation' ? artifact.artifactId : null,
        });
      }
    });

    if (!finalError && !isCancelled) {
      yield { type: 'turn.completed', turnId };
    }
  }
}
