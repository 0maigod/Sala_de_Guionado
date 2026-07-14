import { db } from '@/db';
import { projectAgentAssignments, externalAgentConnections, specialistPerspectives, agentExecutionBriefs } from '@/db/schema/agents';
import { agentRuns } from '@/db/schema/impact';
import { createOpenClawExecutor } from '@/modules/ai/infrastructure/createOpenClawExecutor';
import { ExecuteValidatedAgentOutput } from './ExecuteValidatedAgentOutput';
import { WorkflowEventPublisher } from './WorkflowEventPublisher';
import { SpecialistPerspectivePayloadSchema } from '@/modules/ai/domain/Schemas';
import { eq } from 'drizzle-orm';
import { randomUUID, createHash } from 'crypto';

export interface RunAssignedSpecialistCommand {
  assignmentId: string;
  projectId: string;
  userId: string;
  baseRevisionId: string;
  changeRequestId: string;
  input: string;
  forcedAgentRunId?: string;
  forcedSessionKey?: string;
  perspectiveSessionId?: string;
}

export class RunAssignedSpecialistUseCase {
  private publisher = new WorkflowEventPublisher();

  async execute(command: RunAssignedSpecialistCommand) {
    // 1. Get assignment, connection & active brief
    const records = await db
      .select({
        assignment: projectAgentAssignments,
        connection: externalAgentConnections,
        brief: agentExecutionBriefs,
      })
      .from(projectAgentAssignments)
      .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
      .innerJoin(agentExecutionBriefs, eq(projectAgentAssignments.executionBriefId, agentExecutionBriefs.id))
      .where(eq(projectAgentAssignments.id, command.assignmentId));

    if (records.length === 0) throw new Error('Assignment or Execution Brief not found');
    const record = records[0];

    const agentRunId = command.forcedAgentRunId || randomUUID();
    const perspectiveId = randomUUID();
    const sessionKey = command.forcedSessionKey || `agent:${record.connection.externalAgentId}:perspective:${perspectiveId}`;
    const targetPerspectiveSessionId = command.perspectiveSessionId || randomUUID();
    
    // 2. Build the Prompt from the Brief
    const briefSnapshot = {
      roleSummary: record.brief.roleSummary,
      responsibilities: record.brief.responsibilitiesJson,
      prohibitions: record.brief.prohibitionsJson,
      outputContract: record.brief.outputContract,
      outputContractVersion: record.brief.outputContractVersion,
    };
    const briefHash = createHash('sha256').update(JSON.stringify(briefSnapshot)).digest('hex');
    const inputHash = createHash('sha256').update(command.input).digest('hex');

    const systemPrompt = `You are assuming the following role: ${record.brief.roleSummary}
Your responsibilities:
${(record.brief.responsibilitiesJson as string[]).map(r => '- ' + r).join('\n')}

PROHIBITIONS (You MUST NOT do the following):
${(record.brief.prohibitionsJson as string[]).map(r => '- ' + r).join('\n')}

You MUST return your analysis strictly as JSON matching the requested schema. Do not include markdown formatting or extra text outside the JSON.

EXPECTED JSON SCHEMA:
{
  "summary": "string (brief overview)",
  "findings": ["string", "string"],
  "risks": ["string", "string"],
  "alternatives": ["string", "string"],
  "evidence": [
    {
      "reference": "string (e.g. Scene 4)",
      "claim": "string",
      "excerpt": "string (optional)"
    }
  ],
  "unresolvedQuestions": ["string", "string"]
}`;

    const executor = createOpenClawExecutor();
    const validatedOutputRunner = new ExecuteValidatedAgentOutput();

    let payload;
    let validationStatus = 'success';
    let errorMessage = '';
    let result = { rawOutput: '', model: 'unknown', provider: 'unknown', durationMs: 0 };
    
    try {
      payload = await validatedOutputRunner.execute({
        executor,
        request: {
          agentId: record.connection.externalAgentId,
          sessionKey,
          input: command.input,
          systemPrompt,
          timeoutMs: 300000,
          expectJson: true,
        },
        schema: SpecialistPerspectivePayloadSchema,
        contractName: 'SpecialistPerspectivePayload',
        contractVersion: '1.0',
        agentRunId,
        projectId: command.projectId,
        userId: command.userId,
        perspectiveSessionId: command.perspectiveSessionId,
        publisher: this.publisher,
      });
      // Fallback variables to populate the agentRun record
      result.rawOutput = JSON.stringify(payload); // We don't have the original rawOutput easily here unless we query the attempts DB, but this works for success
    } catch (e: any) {
      validationStatus = 'failed';
      errorMessage = e.message;
      result.rawOutput = errorMessage;
    }
    
    // 4. Save to DB
    await db.insert(agentRuns).values({
      id: agentRunId,
      projectId: command.projectId,
      changeRequestId: command.changeRequestId,
      taskType: 'specialist_perspective',
      profile: record.assignment.executionRole,
      orchestrator: 'openclaw',
      provider: result.provider,
      model: result.model,
      baseRevisionId: command.baseRevisionId,
      promptVersion: '1',
      schemaVersion: '1',
      executionBriefId: record.brief.id,
      executionBriefVersion: record.brief.version,
      executionBriefHash: briefHash,
      executionBriefSnapshotJson: briefSnapshot,
      inputSnapshotHash: inputHash,
      requestPayload: { input: command.input, sessionKey },
      rawResponse: result.rawOutput,
      normalizedResponse: payload || null,
      validationStatus,
      durationMs: result.durationMs,
      errorCode: validationStatus === 'failed' ? 'VALIDATION_ERROR' : null,
    });

    if (validationStatus === 'failed' || !payload) {
      throw new Error(`Failed to validate specialist output: ${errorMessage}`);
    }

    await db.insert(specialistPerspectives).values({
      id: perspectiveId,
      projectId: command.projectId,
      baseRevisionId: command.baseRevisionId,
      assignmentId: command.assignmentId,
      agentRunId: agentRunId,
      perspectiveSessionId: targetPerspectiveSessionId,
      discipline: record.brief.roleSummary, // derived from assignment, not model
      summary: payload.summary,
      findings: payload.findings,
      risks: payload.risks,
      alternatives: payload.alternatives,
      evidence: payload.evidence, // now properly nested { reference, claim, excerpt }
      unresolvedQuestions: payload.unresolvedQuestions,
    });

    return { perspectiveId, payload, agentRunId, perspectiveSessionId: targetPerspectiveSessionId };
  }
}
