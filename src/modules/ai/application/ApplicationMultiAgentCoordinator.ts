import { db } from '@/db';
import { agentRuns } from '@/db/schema';
import { projectAgentAssignments, externalAgentConnections } from '@/db/schema/agents';
import { eq, and } from 'drizzle-orm';
import { OpenClawAgentExecutor } from '../infrastructure/OpenClawAgentExecutor';
import crypto from 'crypto';

export interface CoordinatorTaskRequest {
  projectId: string;
  changeRequestId: string;
  baseRevisionId: string;
  narrativeContext: string;
  intentText: string;
}

interface AgentDefinition {
  profile: string; // Will store displayName
  externalAgentId: string;
  systemPrompt: string;
  userPrompt: string;
  jsonSchema: any;
  required: boolean;
}

export class ApplicationMultiAgentCoordinator {
  private executor = new OpenClawAgentExecutor();
  private maxConcurrency = parseInt(process.env.AI_MAX_CONCURRENCY || '2', 10);

  private generateContextHash(context: string): string {
    return crypto.createHash('sha256').update(context).digest('hex');
  }

  private async executeAgentWithFallback(
    agentDef: AgentDefinition,
    commonProps: any,
    contextHash: string
  ): Promise<any & { agentRunId: string }> {
    let attempt = 1;
    let fallbackUsed = false;
    let fallbackReason: string | null = null;
    let currentModel = 'openclaw-model';

    while (attempt <= 2) {
      try {
        const result = await this.executor.execute({
          agentId: agentDef.externalAgentId,
          sessionKey: `dummy-session-${Date.now()}`,
          input: `System Instructions: ${agentDef.systemPrompt}\n\nUser Input: ${agentDef.userPrompt}`,
          timeoutMs: 60000
        });

        let normalizedResponse = null;
        let validationStatus: 'success' | 'error' = 'error';
        let errorCode;
        
        try {
          normalizedResponse = JSON.parse(result.rawOutput);
          validationStatus = 'success';
        } catch (e) {
          validationStatus = 'error';
          errorCode = 'JSON_PARSE_ERROR';
        }

        if (validationStatus === 'error' && attempt === 1) {
          attempt++;
          continue; 
        }

        if (validationStatus === 'error' && attempt > 1) {
          throw new Error('Invalid JSON structure after repair attempt');
        }

        const [run] = await db.insert(agentRuns).values({
          projectId: commonProps.projectId,
          changeRequestId: commonProps.changeRequestId,
          taskType: commonProps.taskType,
          profile: agentDef.profile,
          orchestrator: 'ApplicationCoordinator',
          provider: result.provider,
          model: result.model || currentModel,
          baseRevisionId: commonProps.baseRevisionId,
          contextHash,
          modelProfile: 'openclaw-specialist',
          promptVersion: commonProps.promptVersion || 'v1',
          schemaVersion: commonProps.schemaVersion || 'v1',
          executionBriefId: commonProps.executionBriefId || '00000000-0000-0000-0000-000000000000',
          executionBriefVersion: commonProps.executionBriefVersion || 1,
          executionBriefHash: commonProps.executionBriefHash || 'dummy-hash',
          executionBriefSnapshotJson: commonProps.executionBriefSnapshotJson || {},
          inputSnapshotHash: commonProps.inputSnapshotHash || 'dummy-input-hash',
          fallbackUsed,
          fallbackReason,
          attemptNumber: attempt,
          requestPayload: { input: agentDef.userPrompt },
          rawResponse: result.rawOutput,
          normalizedResponse,
          validationStatus,
          durationMs: result.durationMs,
        }).returning();

        return { rawOutput: result.rawOutput, normalizedResponse, validationStatus, agentRunId: run.id };

      } catch (error: any) {
        if (attempt === 1) {
          fallbackUsed = true;
          fallbackReason = (error.message || 'Unknown error').substring(0, 250);
          attempt++;
        } else {
          const errorMsg = (error.message || 'Unknown error').substring(0, 250);
          
          const [run] = await db.insert(agentRuns).values({
            projectId: commonProps.projectId,
            changeRequestId: commonProps.changeRequestId,
            taskType: commonProps.taskType,
            profile: agentDef.profile,
            orchestrator: 'ApplicationCoordinator',
            provider: 'unknown',
            model: currentModel,
            baseRevisionId: commonProps.baseRevisionId,
            contextHash,
            modelProfile: 'openclaw-specialist',
            promptVersion: commonProps.promptVersion || 'v1',
            schemaVersion: commonProps.schemaVersion || 'v1',
            executionBriefId: commonProps.executionBriefId || '00000000-0000-0000-0000-000000000000',
            executionBriefVersion: commonProps.executionBriefVersion || 1,
            executionBriefHash: commonProps.executionBriefHash || 'dummy-hash',
            executionBriefSnapshotJson: commonProps.executionBriefSnapshotJson || {},
            inputSnapshotHash: commonProps.inputSnapshotHash || 'dummy-input-hash',
            fallbackUsed,
            fallbackReason,
            attemptNumber: attempt,
            requestPayload: { input: agentDef.userPrompt },
            rawResponse: JSON.stringify({ error: errorMsg }),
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

    // Load dynamic specialists from DB instead of hardcoded list
    const assignments = await db
      .select({
        assignment: projectAgentAssignments,
        conn: externalAgentConnections
      })
      .from(projectAgentAssignments)
      .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
      .where(
        and(
          eq(projectAgentAssignments.projectId, params.projectId),
          eq(projectAgentAssignments.executionRole, 'specialist'),
          eq(projectAgentAssignments.enabled, true)
        )
      )
      .orderBy(projectAgentAssignments.displayOrder);

    const agents: AgentDefinition[] = assignments.map(record => ({
      profile: record.conn.displayNameSnapshot,
      externalAgentId: record.conn.externalAgentId,
      systemPrompt: 'Eres un especialista en narrativa. Responde con el JSON requerido y analiza el canon respecto al cambio.',
      userPrompt: `Canon:\n${params.narrativeContext}\n\nCambio:\n${params.intentText}`,
      jsonSchema: specialistSchema,
      required: record.assignment.required,
    }));

    if (agents.length === 0) {
      console.warn("No specialists configured for this project. Returning empty perspectives.");
      return { consolidatedItems: [], rawPerspectives: [], contextHash };
    }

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
