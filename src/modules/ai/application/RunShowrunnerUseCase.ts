import { db } from '@/db';
import { changeRequests, showrunnerRuns, agentRuns, projects, impactReports } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createAgentExecutor } from '../../ai/infrastructure/createAgentExecutor';
import { ConsolidatedPerspectives } from './MechanicalPerspectiveConsolidator';
import { ShowrunnerResult, ShowrunnerResultSchema } from '../contracts/showrunner';

export class GovernancePipelineError extends Error {
  public code?: string;
  public detail?: string;
  public constraint?: string;
  public table?: string;

  constructor(message: string, cause?: any) {
    super(message);
    this.name = 'GovernancePipelineError';
    if (cause && typeof cause === 'object') {
      this.code = cause.code;
      this.detail = cause.detail;
      this.constraint = cause.constraint_name || cause.constraint;
      this.table = cause.table_name || cause.table;
    }
  }
}

export class RunShowrunnerUseCase {
  async execute(params: {
    changeRequestId: string;
    reportId: string;
    narrativeContext: string;
    consolidated: ConsolidatedPerspectives;
  }): Promise<{ showrunnerRunId: string; result: ShowrunnerResult }> {
    return await db.transaction(async (tx) => {
      // 1. Validar explícitamente FKs
      const [req] = await tx.select().from(changeRequests).where(eq(changeRequests.id, params.changeRequestId));
      if (!req) throw new GovernancePipelineError('Change request not found');

      const [proj] = await tx.select().from(projects).where(eq(projects.id, req.projectId));
      if (!proj) throw new GovernancePipelineError('Project not found');

      const [report] = await tx.select().from(impactReports).where(eq(impactReports.id, params.reportId));
      if (!report) throw new GovernancePipelineError('Impact report (Perspective Session) not found');

      const ai = createAgentExecutor();
      const orchestratorName = process.env.AI_PROVIDER || 'mock';

      const prompt = `Actúa como VONCLO, el Showrunner. Tienes autoridad editorial final.
Recibirás el canon actual, la intención del usuario y perspectivas consolidadas de especialistas.
Debes adoptar, rechazar o conservar como tensión productiva dichas perspectivas, 
y proponer los cambios narrativos estructurados requeridos para resolver la solicitud. No propongas operaciones de BD.`;

      const userPrompt = `Canon actual:\n${params.narrativeContext}
      
Intención: ${req.intentText}

Perspectivas Consolidadas:
${JSON.stringify(params.consolidated, null, 2)}`;

      const aiResult = await ai.executeTask({
        projectId: req.projectId,
        changeRequestId: req.id,
        taskType: 'showrunner_decision',
        profile: 'VONCLO',
        modelProfile: 'showrunner',
        baseRevisionId: req.baseRevisionId,
        systemPrompt: prompt,
        userPrompt: userPrompt,
        schemaVersion: '1.0',
        jsonSchema: {
          type: "object",
          properties: {
            editorialDecision: { type: "string" },
            dispositions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  agentProfile: { type: "string" },
                  focusArea: { type: "string" },
                  status: { type: "string", enum: ["adopted", "rejected", "conserved_as_tension"] },
                  reasoning: { type: "string" }
                },
                required: ["agentProfile", "focusArea", "status", "reasoning"]
              }
            },
            narrativeArtifact: { type: "object" },
            proposedChanges: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  targetReference: { type: "string" },
                  targetType: { type: "string", enum: ["scene", "character", "fact", "relationship", "structure"] },
                  action: { type: "string", enum: ["create", "rewrite", "remove", "reorder"] },
                  intention: { type: "string" },
                  proposedContent: { type: "object" },
                  rationale: { type: "string" }
                },
                required: ["targetType", "action", "intention", "rationale"]
              }
            }
          },
          required: ["editorialDecision", "dispositions", "proposedChanges"]
        },
        timeoutMs: 300000
      });

      // Registrar Agent Run estándar para trazabilidad técnica
      await tx.insert(agentRuns).values({
        projectId: req.projectId,
        changeRequestId: req.id,
        taskType: 'showrunner_decision',
        profile: 'VONCLO',
        orchestrator: orchestratorName,
        provider: aiResult.provider,
        model: aiResult.model,
        modelProfile: 'showrunner',
        promptVersion: '1.0',
        schemaVersion: '1.0',
        baseRevisionId: req.baseRevisionId,
        requestPayload: { prompt, userPrompt },
        rawResponse: typeof aiResult.rawResponse === 'string' ? aiResult.rawResponse : JSON.stringify(aiResult.rawResponse),
        normalizedResponse: aiResult.normalizedResponse,
        validationStatus: aiResult.validationStatus,
        durationMs: aiResult.durationMs,
        errorCode: aiResult.errorCode,
      });

      if (aiResult.validationStatus !== 'success' || !aiResult.normalizedResponse) {
        throw new GovernancePipelineError(`VONCLO Execution Failed: ${aiResult.errorCode}`);
      }

      // Validación Zod
      const parseResult = ShowrunnerResultSchema.safeParse(aiResult.normalizedResponse);
      if (!parseResult.success) {
        throw new GovernancePipelineError(`VONCLO Output Validation Failed: ${parseResult.error.message}`);
      }

      const showrunnerResult = parseResult.data;
      const rawOutputStr = typeof aiResult.rawResponse === 'string' ? aiResult.rawResponse : JSON.stringify(aiResult.rawResponse);

      try {
        // Registrar explícitamente en la tabla de showrunner_runs
        const [srRun] = await tx.insert(showrunnerRuns).values({
          projectId: req.projectId,
          changeRequestId: req.id,
          baseRevisionId: req.baseRevisionId,
          perspectiveSessionId: params.reportId,
          modelProfileId: 'showrunner',
          status: 'completed',
          decisionsJson: showrunnerResult.dispositions,
          proposedChangesJson: showrunnerResult.proposedChanges,
          narrativeArtifactJson: showrunnerResult.narrativeArtifact || null,
          rawOutput: rawOutputStr,
        }).returning();

        return {
          showrunnerRunId: srRun.id,
          result: showrunnerResult
        };
      } catch (err: any) {
        throw new GovernancePipelineError('Failed to persist showrunner run', err);
      }
    });
  }
}

