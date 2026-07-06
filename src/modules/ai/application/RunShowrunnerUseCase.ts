import { db } from '../../../db';
import { projectAgentAssignments, externalAgentConnections, perspectiveSessions, specialistPerspectives, mechanicalPerspectiveBundles, agentExecutionBriefs } from '../../../db/schema/agents';
import { showrunnerRuns, agentRuns, changeRequests } from '../../../db/schema/impact';
import { eq, and } from 'drizzle-orm';
import { WorkflowEventPublisher } from './WorkflowEventPublisher';
import { createOpenClawExecutor } from '../infrastructure/createOpenClawExecutor';
import { ExecuteValidatedAgentOutput, SemanticValidationError } from './ExecuteValidatedAgentOutput';
import { ShowrunnerInput, ShowrunnerResult, ShowrunnerResultSchema } from '../domain/ShowrunnerContracts';
import { CompileProposalOperationsUseCase } from './CompileProposalOperationsUseCase';
import { randomUUID } from 'crypto';

export interface RunShowrunnerCommand {
  projectId: string;
  changeRequestId: string;
  perspectiveSessionId: string;
  workflowRunId?: string;
  userId: string;
}

export class RunShowrunnerUseCase {
  private publisher = new WorkflowEventPublisher();
  private executor = createOpenClawExecutor();
  private compiler = new CompileProposalOperationsUseCase();

  async execute(command: RunShowrunnerCommand) {
    const session = await db.query.perspectiveSessions.findFirst({
      where: (s, { eq }) => eq(s.id, command.perspectiveSessionId)
    });

    if (!session) throw new Error("PerspectiveSession not found");
    if (session.status !== 'completed' && session.status !== 'partially_completed') {
      throw new Error(`Cannot run showrunner. Session is ${session.status}`);
    }

    // Must not have failed required specialists
    if (session.status === 'failed') {
      throw new Error("Cannot run showrunner. Required specialists failed.");
    }

    const bundle = await db.query.mechanicalPerspectiveBundles.findFirst({
      where: (b, { eq }) => eq(b.perspectiveSessionId, command.perspectiveSessionId)
    });

    if (!bundle) throw new Error("Mechanical bundle not found");

    const showrunnerRows = await db
      .select({
        assignment: projectAgentAssignments,
        connection: externalAgentConnections,
        brief: agentExecutionBriefs,
      })
      .from(projectAgentAssignments)
      .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
      .innerJoin(agentExecutionBriefs, eq(projectAgentAssignments.executionBriefId, agentExecutionBriefs.id))
      .where(and(
        eq(projectAgentAssignments.projectId, command.projectId),
        eq(projectAgentAssignments.executionRole, 'showrunner'),
        eq(projectAgentAssignments.enabled, true)
      ))
      .limit(1);

    if (showrunnerRows.length === 0) {
      throw new Error("SHOWRUNNER_NOT_CONFIGURED");
    }

    const showrunnerAssignment = showrunnerRows[0].assignment;
    const connection = showrunnerRows[0].connection;
    const brief = showrunnerRows[0].brief;

    if (connection.status !== 'available') {
      throw new Error("SHOWRUNNER_UNAVAILABLE");
    }

    // Build Perspectives
    const perspectivesRows = await db
      .select({
        perspective: specialistPerspectives,
        assignment: projectAgentAssignments,
        connection: externalAgentConnections,
      })
      .from(specialistPerspectives)
      .innerJoin(projectAgentAssignments, eq(specialistPerspectives.assignmentId, projectAgentAssignments.id))
      .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
      .where(eq(specialistPerspectives.perspectiveSessionId, command.perspectiveSessionId));

    const perspectivesInput = perspectivesRows.map(row => ({
      perspectiveId: row.perspective.id,
      externalAgentId: row.connection.externalAgentId,
      displayNameSnapshot: row.connection.displayNameSnapshot,
      disciplineKey: row.perspective.discipline,
      disciplineLabel: row.perspective.discipline,
      summary: row.perspective.summary,
      findings: row.perspective.findings as any[],
      risks: row.perspective.risks as any[],
      alternatives: row.perspective.alternatives as any[],
      evidence: row.perspective.evidence as any[],
      unresolvedQuestions: row.perspective.unresolvedQuestions as string[],
    }));

    const showrunnerInput: ShowrunnerInput = {
      request: {
        text: session.requestText,
        requestedArtifactType: "scene",
      },
      projectId: command.projectId,
      baseRevisionId: session.baseRevisionId,
      relevantCanon: {},
      perspectives: perspectivesInput,
      mechanicalBundle: bundle.resultJson,
      outputContractVersion: "showrunner-result-v1"
    };

    // Ensure we have a valid change request ID
    let changeRequestId = command.changeRequestId;

    const showrunnerRunId = randomUUID();
    const agentRunId = randomUUID();
    const sessionKey = `agent:${connection.externalAgentId}:showrunner:${showrunnerRunId}:${agentRunId}`;

    await this.publisher.publish({
      type: 'showrunner_started',
      perspectiveSessionId: command.perspectiveSessionId,
      projectId: command.projectId,
      userId: command.userId,
      assignmentId: showrunnerAssignment.id,
      externalAgentId: connection.externalAgentId,
      timestamp: new Date().toISOString(),
      status: 'running'
    }, true);

    await db.insert(showrunnerRuns).values({
      id: showrunnerRunId,
      projectId: command.projectId,
      changeRequestId: changeRequestId,
      baseRevisionId: session.baseRevisionId,
      perspectiveSessionId: session.id,
      modelProfileId: 'showrunner',
      status: 'running',
    });

    const inputJsonStr = JSON.stringify(showrunnerInput, null, 2);
    const validatedOutputRunner = new ExecuteValidatedAgentOutput();
    
    let validatedResult: ShowrunnerResult;
    let result = { rawOutput: '', model: 'unknown', provider: 'unknown', durationMs: 0 };
    
    try {
      validatedResult = await validatedOutputRunner.execute<ShowrunnerResult>({
        executor: this.executor,
        request: {
          agentId: connection.externalAgentId,
          sessionKey,
          input: inputJsonStr,
          systemPrompt: `Role: ${brief.roleSummary}\nResponsibilities: ${JSON.stringify(brief.responsibilitiesJson)}\nProhibitions: ${JSON.stringify(brief.prohibitionsJson)}\n\nIMPORTANT: OUTPUT STRICT JSON ADHERING TO THE FOLLOWING SCHEMA:\n{\n  "editorialDecision": "string",\n  "rationale": "string",\n  "dispositions": [\n    {\n      "perspectiveId": "uuid",\n      "status": "adopted" | "partially_adopted" | "rejected" | "preserved_as_tension" | "requires_human_decision",\n      "reason": "string"\n    }\n  ],\n  "preservedTensions": ["string"],\n  "humanQuestions": ["string"],\n  "narrativeArtifact": {\n    "artifactType": "string",\n    "title": "string (optional)",\n    "targetReference": "string (optional)",\n    "content": "string"\n  },\n  "proposedChanges": [\n    {\n      "targetType": "string",\n      "targetReference": "string (optional)",\n      "action": "string",\n      "intention": "string",\n      "proposedContent": "any (optional)",\n      "rationale": "string"\n    }\n  ]\n}`,
          timeoutMs: 300000,
          expectJson: true,
        },
        schema: ShowrunnerResultSchema,
        contractName: 'ShowrunnerResult',
        contractVersion: '1.0',
        agentRunId,
        projectId: command.projectId,
        userId: command.userId,
        perspectiveSessionId: command.perspectiveSessionId,
        publisher: this.publisher,
        semanticValidator: async (data: ShowrunnerResult) => {
          const errors: SemanticValidationError[] = [];
          const validPerspectiveIds = new Set(perspectivesInput.map(p => p.perspectiveId));
          for (let i = 0; i < data.dispositions.length; i++) {
            const disp = data.dispositions[i];
            if (!validPerspectiveIds.has(disp.perspectiveId)) {
              errors.push({ path: `dispositions[${i}].perspectiveId`, message: `INVALID_PERSPECTIVE_REFERENCE: ${disp.perspectiveId}` });
            }
          }
          return errors;
        }
      });
      result.rawOutput = JSON.stringify(validatedResult); // fallback

    // Save to DB
    await db.insert(agentRuns).values({
      id: agentRunId,
      projectId: command.projectId,
      changeRequestId: changeRequestId,
      taskType: 'showrunner',
      profile: 'showrunner',
      orchestrator: 'RunShowrunnerUseCase',
      provider: 'openclaw',
      model: result.model,
      baseRevisionId: session.baseRevisionId,
      promptVersion: '1.0',
      schemaVersion: '1.0',
      executionBriefId: brief.id,
      executionBriefVersion: brief.version,
      executionBriefHash: 'hash',
      executionBriefSnapshotJson: brief,
      inputSnapshotHash: 'hash',
      sessionKey: sessionKey,
      requestPayload: { input: showrunnerInput },
      rawResponse: result.rawOutput,
      normalizedResponse: validatedResult,
      validationStatus: 'success',
      durationMs: result.durationMs,
    });

      await db.update(showrunnerRuns).set({
        status: 'completed',
        agentRunId: agentRunId,
        decisionsJson: { dispositions: validatedResult.dispositions, rationale: validatedResult.rationale, editorialDecision: validatedResult.editorialDecision },
        proposedChangesJson: validatedResult.proposedChanges,
        narrativeArtifactJson: validatedResult.narrativeArtifact,
        rawOutput: result.rawOutput,
        completedAt: new Date()
      }).where(eq(showrunnerRuns.id, showrunnerRunId));

      await this.publisher.publish({
        type: 'showrunner_completed',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        timestamp: new Date().toISOString(),
        status: 'completed'
      }, true);

      // Proposal compiling
      await this.publisher.publish({
        type: 'proposal_compiling',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        timestamp: new Date().toISOString(),
        status: 'running'
      }, true);

      const proposalId = await this.compiler.execute({
        projectId: command.projectId,
        showrunnerRunId: showrunnerRunId,
        baseRevisionId: session.baseRevisionId,
        changeRequestId: changeRequestId,
        result: validatedResult,
        userId: command.userId,
      });

      await this.publisher.publish({
        type: 'proposal_ready',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        timestamp: new Date().toISOString(),
        status: 'completed',
        details: { proposalId }
      }, true);

      return { showrunnerRunId, validatedResult, proposalId };

    } catch (error: any) {
      const isInvalidRef = error.message.includes('INVALID_PERSPECTIVE_REFERENCE');
      const isZodError = error.name === 'ZodError';
      
      await db.insert(agentRuns).values({
        id: agentRunId,
        projectId: command.projectId,
        changeRequestId: changeRequestId,
        taskType: 'showrunner',
        profile: 'showrunner',
        orchestrator: 'RunShowrunnerUseCase',
        provider: 'openclaw',
        model: 'unknown',
        baseRevisionId: session.baseRevisionId,
        promptVersion: '1.0',
        schemaVersion: '1.0',
        executionBriefId: brief.id,
        executionBriefVersion: brief.version,
        executionBriefHash: 'hash',
        executionBriefSnapshotJson: brief,
        inputSnapshotHash: 'hash',
        sessionKey: sessionKey,
        requestPayload: { input: showrunnerInput },
        rawResponse: typeof result !== 'undefined' ? result.rawOutput : '',
        validationStatus: 'failed',
        errorCode: isInvalidRef ? 'INVALID_PERSPECTIVE_REFERENCE' : (isZodError ? 'ZOD_VALIDATION_FAILED' : 'OPENCLAW_UNAVAILABLE'),
        durationMs: 0,
      });

      await db.update(showrunnerRuns).set({
        status: 'failed',
        agentRunId: agentRunId,
        error: error.message,
        rawOutput: typeof result !== 'undefined' ? result.rawOutput : null,
        completedAt: new Date()
      }).where(eq(showrunnerRuns.id, showrunnerRunId));

      await this.publisher.publish({
        type: 'showrunner_failed',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        timestamp: new Date().toISOString(),
        status: 'failed',
        details: { error: error.message }
      }, true);

      throw error;
    }
  }
}
