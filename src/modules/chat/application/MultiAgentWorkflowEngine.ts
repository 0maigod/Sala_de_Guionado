import { ChatTurnIntent } from '../domain/types';
import { ChatStreamEvent } from '../contracts/events';
import { createAgentExecutor } from '../../ai/infrastructure/createAgentExecutor';
import { ApplicationMultiAgentCoordinator } from '../../ai/application/ApplicationMultiAgentCoordinator';
import { SubmitChangeRequestUseCase } from '../../impact/application/SubmitChangeRequestUseCase';
import { ResolveDirectImpactUseCase } from '../../impact/application/ResolveDirectImpactUseCase';
import { GenerateImpactReportUseCase } from '../../impact/application/GenerateImpactReportUseCase';
import { GenerateProposalOperationsUseCase } from '../../impact/application/GenerateProposalOperationsUseCase';
import { EvaluateProposalQualityUseCase } from '../../impact/application/EvaluateProposalQualityUseCase';
import { db } from '@/db';
import { changeRequests, impactReports, impactItems } from '@/db/schema';
import { eq } from 'drizzle-orm';

import { MechanicalPerspectiveConsolidator } from '../../ai/application/MechanicalPerspectiveConsolidator';
import { RunShowrunnerUseCase } from '../../ai/application/RunShowrunnerUseCase';
import { CompileProposalOperationsUseCase } from '../../impact/application/CompileProposalOperationsUseCase';
import { BuildNarrativeContextUseCase } from '../../impact/application/BuildNarrativeContextUseCase';

export class MultiAgentWorkflowEngine {
  async *executeWorkflow(
    intent: ChatTurnIntent,
    context: any,
    content: string,
    userId: string,
    signal?: AbortSignal
  ): AsyncGenerator<ChatStreamEvent, void, unknown> {
    
    if (signal?.aborted) throw new Error('Aborted');

    if (intent === 'conversation' || intent === 'unknown') {
      yield { type: 'agent.started', profile: 'ConversationalAgent' };
      yield { type: 'text.delta', text: 'Entendido. ¿En qué más puedo ayudarte respecto a la historia?' };
      yield { type: 'agent.completed', profile: 'ConversationalAgent', result: {} };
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
        
        const workflowRunId = `wr-${Date.now()}`;
        yield { type: 'workflow.progress', workflowRunId, stage: 'request_received', status: 'completed', occurredAt: new Date().toISOString() };

        const submitCR = new SubmitChangeRequestUseCase();
        const cr = await submitCR.execute({ projectId: context.projectId, authorId: userId, intentText: content });
        crId = cr.id;

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'impact_resolving', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        const resolveImpact = new ResolveDirectImpactUseCase();
        const report = await resolveImpact.execute({ changeRequestId: crId });

        const buildContext = new BuildNarrativeContextUseCase();
        const narrativeContext = await buildContext.execute({ changeRequestId: crId });
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'impact_resolving', status: 'completed', occurredAt: new Date().toISOString() };

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'specialists_started', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        const genImpact = new GenerateImpactReportUseCase();
        const { report: finalReport, rawPerspectives } = await genImpact.execute({ reportId: report.id });
        
        // MVP: Emitting specialist_completed right after they all finish for simplicity, 
        // since we run them in Promise.all internally. The mock latency will just apply to the whole block if not careful,
        // but we'll adapt MockAgentExecutor to handle individual tasks properly if needed.
        yield { type: 'artifact.created', artifactType: 'impact_report', artifactId: finalReport.id };
        for (const p of rawPerspectives) {
           yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, agentId: p.agentProfile, stage: 'specialist_completed', status: 'completed', occurredAt: new Date().toISOString(), payload: p };
        }
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'specialists_completed', status: 'completed', occurredAt: new Date().toISOString() };

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'perspectives_consolidating', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        const consolidator = new MechanicalPerspectiveConsolidator();
        const items = await db.select().from(impactItems).where(eq(impactItems.reportId, finalReport.id));
        const consolidated = consolidator.execute({
          impactReport: { id: finalReport.id, items },
          perspectives: rawPerspectives
        });
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'perspectives_consolidated', status: 'completed', occurredAt: new Date().toISOString(), payload: consolidated };

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, stage: 'showrunner_started', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        const runShowrunner = new RunShowrunnerUseCase();
        const { showrunnerRunId, result: showrunnerResult } = await runShowrunner.execute({
          changeRequestId: crId,
          reportId: finalReport.id,
          narrativeContext,
          consolidated
        });
        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, showrunnerRunId, stage: 'showrunner_completed', status: 'completed', occurredAt: new Date().toISOString(), payload: showrunnerResult };

        yield { type: 'workflow.progress', workflowRunId, changeRequestId: crId, showrunnerRunId, stage: 'proposal_compiling', status: 'running', occurredAt: new Date().toISOString() };
        if (signal?.aborted) throw new Error('Aborted');
        const compileOps = new CompileProposalOperationsUseCase();
        const proposal = await compileOps.execute({
          changeRequestId: crId,
          reportId: finalReport.id,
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

        yield { type: 'workflow.progress', stage: 'failed', status: 'failed', occurredAt: new Date().toISOString(), payload: { error: errorMessage }, technicalDetails };
        yield { type: 'agent.failed', profile: 'ChangeRequestAgent', error: errorMessage };
        throw err;
      }
      return;
    }

    yield { type: 'warning', message: `Flujo para intento '${intent}' no está completamente implementado.` };
  }
}
