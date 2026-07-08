import { ChatTurnIntent } from '../domain/types';
import { ChatStreamEvent } from '../contracts/events';
import { randomUUID } from 'crypto';
import { createAgentExecutor } from '../../ai/infrastructure/createAgentExecutor';
import { ApplicationMultiAgentCoordinator } from '../../ai/application/ApplicationMultiAgentCoordinator';
import { SubmitChangeRequestUseCase } from '../../impact/application/SubmitChangeRequestUseCase';
import { ResolveDirectImpactUseCase } from '../../impact/application/ResolveDirectImpactUseCase';
import { GenerateImpactReportUseCase } from '../../impact/application/GenerateImpactReportUseCase';
import { GenerateProposalOperationsUseCase } from '../../impact/application/GenerateProposalOperationsUseCase';
import { EvaluateProposalQualityUseCase } from '../../impact/application/EvaluateProposalQualityUseCase';
import { db } from '@/db';
import { changeRequests, impactReports, impactItems, agentRuns } from '@/db/schema';
import { eq } from 'drizzle-orm';

import { RunIsolatedSpecialistsUseCase } from '../../ai/application/RunIsolatedSpecialistsUseCase';
import { RunShowrunnerUseCase } from '../../ai/application/RunShowrunnerUseCase';
import { CompileProposalOperationsUseCase } from '../../impact/application/CompileProposalOperationsUseCase';
import { BuildNarrativeContextUseCase } from '../../impact/application/BuildNarrativeContextUseCase';

export class MultiAgentWorkflowEngine {
  async *executeWorkflow(
    intent: ChatTurnIntent,
    context: any,
    content: string,
    userId: string,
    agentIds?: string[],
    signal?: AbortSignal
  ): AsyncGenerator<ChatStreamEvent, void, unknown> {
    
    if (signal?.aborted) throw new Error('Aborted');

    if (intent === 'conversation' || intent === 'unknown') {
      const targetAgentId = agentIds && agentIds.length > 0 ? agentIds[0] : 'vonclo';
      yield { type: 'agent.started', profile: targetAgentId };
      
      let systemPrompt = 'Eres un showrunner y asistente creativo en una sala de guionistas virtual. Responde de manera concisa y colaborativa a las ideas del usuario.';
      
      let finalInput = content;
      let sessionKey = `agent:${targetAgentId}:chat-${context.threadId || context.projectId}`;
      let explorationContextLog: any = null;

      let interactionMode = context.explorationContextData?.interactionMode;

      if (context.explorationContextData) {
        if (interactionMode === 'propose') {
           systemPrompt += `\n\nEl usuario te está pidiendo que propongas directamente una respuesta para la sección "${context.explorationContextData.activeQuestionKey}". Tu respuesta completa será considerada como un artefacto estructurado (field_candidate).`;
        } else if (interactionMode === 'collaborate') {
           systemPrompt += `\n\nEl usuario quiere pensar juntos la sección "${context.explorationContextData.activeQuestionKey}". Conversa con él. Si en algún momento llegan a una conclusión o quieres proponer una versión final para el campo, envuélvela en etiquetas <field_candidate>Tu texto final propuesto</field_candidate>.`;
        }
        
        // Enviar como datos delimitados en el input del usuario en lugar del system prompt
        finalInput = `${context.explorationContextData.formattedContext}\n\n=== NUEVA SOLICITUD ===\n${content}`;
        // Si hay una sesión activa, el sessionKey usa la sesión de exploración
        sessionKey = `agent:${targetAgentId}:explore-${context.explorationContextData.sessionId}`;
        explorationContextLog = context.explorationContextData;
      }
      
      const { OpenClawAgentExecutor } = require('../../ai/infrastructure/OpenClawAgentExecutor');
      const executor = new OpenClawAgentExecutor();
      try {
        if (signal?.aborted) throw new Error('Aborted');

        const res = await executor.execute({
          agentId: targetAgentId,
          sessionKey: sessionKey,
          input: finalInput,
          systemPrompt,
          timeoutMs: 120000,
          signal
        });

        // Insert into agent_runs for traceability
        await db.insert(agentRuns).values({
          projectId: context.projectId,
          taskType: 'exploration_chat',
          profile: targetAgentId,
          orchestrator: 'OpenClaw',
          provider: res.provider || 'unknown',
          model: res.model || 'unknown',
          promptVersion: 'v1',
          schemaVersion: '1.0',
          explorationSessionId: explorationContextLog?.sessionId,
          questionKey: null, // Since this is a general chat turn, we might not have the active question key. 
          contextBuilderVersion: 'v1',
          contextHash: explorationContextLog?.contextHash || context.contextHash,
          answerVersionIds: explorationContextLog?.answerVersionIds || [],
          referenceIds: explorationContextLog?.referenceIds || [],
          requestPayload: { input: finalInput, systemPrompt },
          rawResponse: res.rawOutput,
          validationStatus: 'success',
          durationMs: res.durationMs || 0,
        });

        if (signal?.aborted) throw new Error('Aborted');

        if (res.rawOutput) {
          // Check for <field_candidate> tags
          const match = res.rawOutput.match(/<field_candidate>([\s\S]*?)<\/field_candidate>/);
          const candidateContent = match ? match[1].trim() : (interactionMode === 'propose' ? res.rawOutput.trim() : null);

          // We output the text Delta without the tags for the UI if tags exist, or just the raw output
          let cleanOutput = res.rawOutput;
          if (match) {
            cleanOutput = cleanOutput.replace(/<field_candidate>[\s\S]*?<\/field_candidate>/g, '').trim();
            if (!cleanOutput) {
               cleanOutput = "Aquí tienes una propuesta:"; // Fallback if the model only returned the tags
            }
          }

          yield { type: 'text.delta', text: cleanOutput };

          if (candidateContent && explorationContextLog?.activeQuestionKey) {
            yield {
              type: 'artifact.created',
              artifactType: 'field_candidate',
              artifactId: `candidate-${Date.now()}`,
              payload: {
                questionKey: explorationContextLog.activeQuestionKey,
                content: candidateContent,
                agentId: targetAgentId,
                isPremature: explorationContextLog.activeQuestionState?.isPremature || false,
                missingPrerequisites: explorationContextLog.activeQuestionState?.missingPrerequisites || [],
                provenance: 'vonclo'
              }
            };
          }
        } else {
          yield { type: 'text.delta', text: 'Entendido. ¿En qué más puedo ayudarte respecto a la historia?' };
        }
        
        yield { type: 'agent.completed', profile: targetAgentId, result: res };
      } catch (err: any) {
        yield { type: 'agent.failed', profile: targetAgentId, error: err.message };
        yield { type: 'text.delta', text: 'Entendido. (Nota: Modo desconectado - ' + err.message + ')' };
        yield { type: 'agent.completed', profile: targetAgentId, result: {} };
      }
      return;
    }

    if (intent === 'explain-canon') {
      yield { type: 'agent.started', profile: 'CanonExplainerAgent' };
      
      const executor = createAgentExecutor();
      
      try {
        yield { type: 'text.delta', text: 'Consultando el canon...\n' };
        
        if (signal?.aborted) throw new Error('Aborted');

        const res = await executor.executeTask({
          projectId: context.projectId,
          changeRequestId: 'temp-chat-explain',
          taskType: 'chat_explain',
          profile: 'CanonExplainerAgent',
          modelProfile: 'primary_analysis',
          baseRevisionId: context.baseRevisionId,
          systemPrompt: 'Eres un experto en el canon. Explica de forma concisa.',
          userPrompt: content,
          schemaVersion: '1.0',
          jsonSchema: { type: 'object', properties: { explanation: { type: 'string' } } },
          timeoutMs: 30000
        });

        if (signal?.aborted) throw new Error('Aborted');

        if (res.normalizedResponse?.explanation) {
          yield { type: 'text.delta', text: res.normalizedResponse.explanation };
        } else {
          yield { type: 'text.delta', text: res.rawResponse };
        }

        yield { type: 'agent.completed', profile: 'CanonExplainerAgent', result: res };
      } catch (err: any) {
        yield { type: 'agent.failed', profile: 'CanonExplainerAgent', error: err.message };
        throw err;
      }
      return;
    }

    if (intent === 'analyze-impact') {
      // (unchanged)
      yield { type: 'agent.started', profile: 'ImpactAnalyzerAgent' };
      yield { type: 'analysis.progress', message: 'Iniciando análisis de impacto...' };
      
      let changeRequestId = '';
      let impactReportId = '';

      try {
        const [cr] = await db.insert(changeRequests).values({
          projectId: context.projectId,
          authorId: userId,
          baseRevisionId: context.baseRevisionId,
          intentText: content,
          status: 'analyzing'
        }).returning();
        changeRequestId = cr.id;

        yield { type: 'analysis.progress', message: 'Ejecutando agentes de continuidad y estructura...' };
        if (signal?.aborted) throw new Error('Aborted');

        const coordinator = new ApplicationMultiAgentCoordinator();
        const res = await coordinator.runImpactAnalysis({
          projectId: context.projectId,
          changeRequestId,
          baseRevisionId: context.baseRevisionId,
          narrativeContext: 'Contexto obtenido del chat: ' + context.recentMessages.map((m: any) => m.content).join('\n'),
          intentText: content
        });

        if (signal?.aborted) throw new Error('Aborted');

        const [report] = await db.insert(impactReports).values({
          changeRequestId,
        }).returning();
        impactReportId = report.id;

        if (res.consolidatedItems.length > 0) {
          const itemsToInsert = res.consolidatedItems.map((item: any) => ({
            reportId: impactReportId,
            agentRunId: item.agentRunId,
            impactType: `analysis_${item.profile}`,
            severity: 'medium',
            provenance: 'ai' as const,
            evidence: item.evidence,
          }));
          await db.insert(impactItems).values(itemsToInsert);
        }

        yield { type: 'text.delta', text: 'He finalizado el análisis de impacto de tu propuesta hipotética. Revisa el reporte generado.' };
        yield { type: 'artifact.created', artifactType: 'impact_report', artifactId: impactReportId };
        
        yield { type: 'agent.completed', profile: 'ImpactAnalyzerAgent', result: { itemsFound: res.consolidatedItems.length } };

      } catch (err: any) {
        if (changeRequestId) {
          await db.update(changeRequests).set({ status: 'failed' }).where(eq(changeRequests.id, changeRequestId));
        }
        yield { type: 'agent.failed', profile: 'ImpactAnalyzerAgent', error: err.message };
        yield { type: 'text.delta', text: `El análisis de impacto ha fallado: ${err.message}` };
        throw err;
      }
      return;
    }

    if (intent === 'request-change') {
      yield { type: 'agent.started', profile: 'ChangeRequestAgent' };
      yield { type: 'analysis.progress', message: 'Registrando solicitud de cambio...' };
      
      let crId = '';
      try {
        if (signal?.aborted) throw new Error('Aborted');
        
        const workflowRunId = randomUUID();
        yield { type: 'workflow.progress', workflowRunId, stage: 'request_received', status: 'completed', occurredAt: new Date().toISOString() };

        const submitCR = new SubmitChangeRequestUseCase();
        const cr = await submitCR.execute({ projectId: context.projectId, authorId: userId, intentText: content });
        crId = cr.id;

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'impact_resolving', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        
        // Use RunIsolatedSpecialistsUseCase instead of the old impact/consolidation use cases
        const perspectiveSessionId = randomUUID();
        
        // This will block while running Ollama sequentially (MVP)
        const runSpecialists = new RunIsolatedSpecialistsUseCase();
        const { sessionStatus, bundle } = await runSpecialists.execute({
          perspectiveSessionId,
          projectId: context.projectId,
          baseRevisionId: context.baseRevisionId,
          requestText: content,
          workflowRunId: workflowRunId,
          userId
        });

        // We need to fetch the generated perspectives to yield them to the frontend
        const savedPerspectives = await db.query.specialistPerspectives.findMany({
          where: (p, { eq }) => eq(p.perspectiveSessionId, perspectiveSessionId)
        });

        for (const p of savedPerspectives) {
           yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'specialist_completed', status: 'completed', occurredAt: new Date().toISOString(), payload: p };
        }
        
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'perspectives_consolidated', status: 'completed', occurredAt: new Date().toISOString(), payload: bundle };

        if (sessionStatus === 'failed') {
          throw new Error('Required specialists failed to analyze the request.');
        }

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'showrunner_started', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        const runShowrunner = new RunShowrunnerUseCase();
        const { showrunnerRunId, validatedResult: showrunnerResult } = await runShowrunner.execute({
          projectId: context.projectId,
          changeRequestId: crId,
          perspectiveSessionId,
          workflowRunId: workflowRunId,
          userId
        });
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, showrunnerRunId, stage: 'showrunner_completed', status: 'completed', occurredAt: new Date().toISOString(), payload: showrunnerResult };

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, showrunnerRunId, stage: 'proposal_compiling', status: 'running', occurredAt: new Date().toISOString() };
        const [report] = await db.insert(impactReports).values({
          changeRequestId: crId,
        }).returning();

        const compileOps = new CompileProposalOperationsUseCase();
        const proposal = await compileOps.execute({
          changeRequestId: crId,
          reportId: report.id,
          showrunnerRunId,
          showrunnerResult
        });
        yield { type: 'artifact.created', artifactType: 'change_proposal', artifactId: proposal.id };
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, showrunnerRunId, proposalId: proposal.id, stage: 'proposal_ready', status: 'completed', occurredAt: new Date().toISOString() };

        yield { type: 'text.delta', text: 'VONCLO ha tomado una decisión editorial y generado una propuesta técnica. Por favor, revisa la propuesta y apruébala para el dry-run.' };
        yield { type: 'agent.completed', profile: 'ChangeRequestAgent', result: { proposalId: proposal.id, showrunnerRunId } };
      } catch (err: any) {
        if (crId) {
          await db.update(changeRequests).set({ status: 'failed' }).where(eq(changeRequests.id, crId));
        }

        let errorMessage = err.message;
        let technicalDetails = undefined;

        if (err.name === 'GovernancePipelineError') {
           errorMessage = `Fallo en el pipeline de gobernanza: ${err.message}`;
           technicalDetails = {
             code: err.code,
             detail: err.detail,
             constraint: err.constraint,
             table: err.table
           };
        } else if (err.message && err.message.includes('relation')) {
           errorMessage = 'Error de base de datos.';
        }

        yield { type: 'workflow.progress', workflowRunId: '', stage: 'failed', status: 'failed', occurredAt: new Date().toISOString(), payload: { error: errorMessage }, technicalDetails };
        yield { type: 'agent.failed', profile: 'ChangeRequestAgent', error: errorMessage };
        yield { type: 'text.delta', text: `La solicitud de cambio ha fallado: ${errorMessage}` };
        throw err;
      }
      return;
    }

    yield { type: 'warning', message: `Flujo para intento '${intent}' no está completamente implementado.` };
  }
}
