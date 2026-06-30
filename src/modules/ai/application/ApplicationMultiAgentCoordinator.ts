import { db } from '@/db';
import { agentRuns } from '@/db/schema';
import { createAgentExecutor } from '../infrastructure/createAgentExecutor';
import { AgentTaskRequest, AgentTaskResult } from '../domain/AgentExecutor';
import { modelProfileRegistry } from '../domain/ModelProfileRegistry';
import crypto from 'crypto';

export interface CoordinatorTaskRequest {
  projectId: string;
  changeRequestId: string;
  baseRevisionId: string;
  narrativeContext: string;
  intentText: string;
}

interface AgentDefinition {
  profile: string;
  modelProfile: string;
  systemPrompt: string;
  userPrompt: string;
  jsonSchema: any;
  required: boolean;
}

export class ApplicationMultiAgentCoordinator {
  private executor = createAgentExecutor();
  private maxConcurrency = parseInt(process.env.AI_MAX_CONCURRENCY || '2', 10);

  private generateContextHash(context: string): string {
    return crypto.createHash('sha256').update(context).digest('hex');
  }

  /**
   * Ejecuta una tarea individual respetando la lógica de Fallback y Reparación de JSON.
   */
  private async executeAgentWithFallback(
    agentDef: AgentDefinition,
    commonProps: any,
    contextHash: string
  ): Promise<AgentTaskResult & { agentRunId: string }> {
    const profileConfig = modelProfileRegistry.getProfile(agentDef.modelProfile);
    
    let attempt = 1;
    let fallbackUsed = false;
    let fallbackReason: string | null = null;
    let currentModel = profileConfig.primaryModel;
    let fallbackIndex = 0;

    while (true) {
      const request: AgentTaskRequest = {
        projectId: commonProps.projectId,
        changeRequestId: commonProps.changeRequestId,
        taskType: commonProps.taskType,
        profile: agentDef.profile,
        modelProfile: agentDef.modelProfile,
        effectiveModel: currentModel,
        baseRevisionId: commonProps.baseRevisionId,
        systemPrompt: agentDef.systemPrompt,
        userPrompt: agentDef.userPrompt,
        schemaVersion: '1.0',
        jsonSchema: agentDef.jsonSchema,
        timeoutMs: profileConfig.timeoutMs,
      };

      try {
        const result = await this.executor.executeTask(request);

        // Si falló validación JSON, intentamos reparar una vez con el mismo modelo
        if (result.validationStatus === 'error' && attempt === 1) {
          attempt++;
          continue; 
        }

        // Si volvió a fallar validación, vamos a fallback
        if (result.validationStatus === 'error' && attempt > 1) {
          throw new Error('Invalid JSON structure after repair attempt');
        }

        // Success! Guardar AgentRun
        const [run] = await db.insert(agentRuns).values({
          projectId: request.projectId,
          changeRequestId: request.changeRequestId,
          taskType: request.taskType,
          profile: request.profile,
          orchestrator: 'ApplicationCoordinator',
          provider: result.provider,
          model: currentModel,
          baseRevisionId: request.baseRevisionId,
          contextHash,
          modelProfile: request.modelProfile,
          promptVersion: '1.0',
          schemaVersion: '1.0',
          fallbackUsed,
          fallbackReason,
          attemptNumber: attempt,
          requestPayload: { systemPrompt: request.systemPrompt, userPrompt: request.userPrompt },
          rawResponse: result.rawResponse,
          normalizedResponse: result.normalizedResponse,
          validationStatus: result.validationStatus,
          durationMs: result.durationMs,
        }).returning();

        return { ...result, agentRunId: run.id };

      } catch (error: any) {
        // Fallback strategy
        if (fallbackIndex < profileConfig.fallbacks.length) {
          fallbackUsed = true;
          fallbackReason = (error.message || 'Unknown error').substring(0, 250);
          currentModel = profileConfig.fallbacks[fallbackIndex];
          fallbackIndex++;
          attempt++;
          console.warn(`[Agent ${agentDef.profile}] Failed with ${fallbackReason}. Trying fallback ${currentModel}`);
        } else {
          // No more fallbacks
          const errorMsg = (error.message || 'Unknown error').substring(0, 250);
          
          const [run] = await db.insert(agentRuns).values({
            projectId: request.projectId,
            changeRequestId: request.changeRequestId,
            taskType: request.taskType,
            profile: request.profile,
            orchestrator: 'ApplicationCoordinator',
            provider: 'unknown',
            model: currentModel,
            baseRevisionId: request.baseRevisionId,
            contextHash,
            modelProfile: request.modelProfile,
            promptVersion: '1.0',
            schemaVersion: '1.0',
            fallbackUsed,
            fallbackReason,
            attemptNumber: attempt,
            requestPayload: { systemPrompt: request.systemPrompt, userPrompt: request.userPrompt },
            rawResponse: '',
            normalizedResponse: null,
            validationStatus: 'error',
            durationMs: 0,
            errorCode: errorMsg.substring(0, 50),
          }).returning();

          if (agentDef.required) {
            throw new Error(`Required agent ${agentDef.profile} failed exhaustively: ${errorMsg}`);
          } else {
            console.warn(`Optional agent ${agentDef.profile} failed. Proceeding without it.`);
            return {
              rawResponse: '',
              normalizedResponse: null,
              validationStatus: 'error',
              errorCode: errorMsg,
              durationMs: 0,
              model: currentModel,
              provider: 'unknown',
              agentRunId: run.id
            };
          }
        }
      }
    }
  }

  /**
   * Implementa concurrencia limitada
   */
  private async runWithConcurrencyLimit<T>(
    tasks: (() => Promise<T>)[]
  ): Promise<T[]> {
    const results: T[] = [];
    const executing: Promise<void>[] = [];

    for (const task of tasks) {
      const p = Promise.resolve().then(() => task());
      results.push(p as any);
      
      const e: Promise<void> = p.then(() => {
        executing.splice(executing.indexOf(e), 1);
      });
      executing.push(e);

      if (executing.length >= this.maxConcurrency) {
        await Promise.race(executing);
      }
    }

    return Promise.all(results as any);
  }

  async runImpactAnalysis(params: CoordinatorTaskRequest) {
    const contextHash = this.generateContextHash(params.narrativeContext);

    const commonProps = {
      projectId: params.projectId,
      changeRequestId: params.changeRequestId,
      baseRevisionId: params.baseRevisionId,
      taskType: 'impact_analysis',
    };

    const specialistSchema = {
      type: 'object',
      properties: {
        focusArea: { type: 'string' },
        findings: { type: 'array', items: { type: 'string' } },
        risks: { type: 'array', items: { type: 'string' } },
        suggestions: { type: 'array', items: { type: 'string' } }
      },
      required: ['focusArea', 'findings', 'risks', 'suggestions']
    };

    const agents: AgentDefinition[] = [
      {
        profile: 'ContinuityAnalyst',
        modelProfile: 'primary_analysis',
        systemPrompt: 'Eres un analista de continuidad estricto. Identifica problemas de cronología, reglas del mundo y objetos.',
        userPrompt: `Canon:\n${params.narrativeContext}\n\nCambio:\n${params.intentText}`,
        jsonSchema: specialistSchema,
        required: true,
      },
      {
        profile: 'NarrativeStructureAnalyst',
        modelProfile: 'primary_analysis',
        systemPrompt: 'Eres un analista narrativo experto. Identifica impactos en la estructura, actos y personajes.',
        userPrompt: `Canon:\n${params.narrativeContext}\n\nCambio:\n${params.intentText}`,
        jsonSchema: specialistSchema,
        required: true,
      },
      {
        profile: 'ToneAnalyst',
        modelProfile: 'primary_analysis',
        systemPrompt: 'Eres experto en tono y atmósfera. Identifica si el cambio respeta el estilo del canon.',
        userPrompt: `Canon:\n${params.narrativeContext}\n\nCambio:\n${params.intentText}`,
        jsonSchema: specialistSchema,
        required: false,
      }
    ];

    const tasks = agents.map(agent => () => this.executeAgentWithFallback(agent, commonProps, contextHash));
    
    // Ejecutar respetando concurrencia
    const results = await this.runWithConcurrencyLimit(tasks);

    // Perspectivas aisladas
    const rawPerspectives: any[] = [];
    const consolidatedItems: Array<{ evidence: string, profile: string, agentRunId: string }> = [];

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      const res = results[i];
      
      if (res.validationStatus === 'success' && res.normalizedResponse) {
        const perspective = res.normalizedResponse as any;
        rawPerspectives.push({
          agentProfile: agent.profile,
          focusArea: perspective.focusArea,
          findings: perspective.findings,
          risks: perspective.risks,
          suggestions: perspective.suggestions,
        });

        // Also add to consolidated items for backwards compatibility in ImpactReport
        consolidatedItems.push({ 
          evidence: JSON.stringify(perspective.findings), 
          profile: agent.profile, 
          agentRunId: res.agentRunId 
        });
      }
    }

    return {
      consolidatedItems,
      rawPerspectives,
      contextHash
    };
  }
}
