import { db } from '../../../db';
import { projectAgentAssignments, externalAgentConnections, perspectiveSessions, specialistPerspectives, mechanicalPerspectiveBundles } from '../../../db/schema/agents';
import { eq, and } from 'drizzle-orm';
import { RunAssignedSpecialistUseCase } from './RunAssignedSpecialistUseCase';
import { WorkflowEventPublisher } from './WorkflowEventPublisher';
import { MechanicalPerspectiveConsolidator } from '../domain/MechanicalPerspectiveConsolidator';
import { randomUUID } from 'crypto';

export interface RunIsolatedSpecialistsCommand {
  perspectiveSessionId: string;
  projectId: string;
  baseRevisionId: string;
  requestText: string;
  workflowRunId?: string;
  userId: string;
}

export class RunIsolatedSpecialistsUseCase {
  private publisher = new WorkflowEventPublisher();
  private specialistRunner = new RunAssignedSpecialistUseCase();
  private consolidator = new MechanicalPerspectiveConsolidator();

  async execute(command: RunIsolatedSpecialistsCommand) {
    // 1. Load active specialist assignments
    const assignmentsRows = await db
      .select({
        assignment: projectAgentAssignments,
        connection: externalAgentConnections,
      })
      .from(projectAgentAssignments)
      .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
      .where(and(
        eq(projectAgentAssignments.projectId, command.projectId),
        eq(projectAgentAssignments.executionRole, 'specialist'),
        eq(projectAgentAssignments.enabled, true)
      ))
      .orderBy(projectAgentAssignments.displayOrder);

    const expectedCount = assignmentsRows.length;

    // 2. Initialize Session
    await db.insert(perspectiveSessions).values({
      id: command.perspectiveSessionId,
      projectId: command.projectId,
      baseRevisionId: command.baseRevisionId,
      workflowRunId: command.workflowRunId,
      requestText: command.requestText,
      expectedSpecialistCount: expectedCount,
      status: 'running',
    });

    await this.publisher.publish({
      type: 'perspective_session_started',
      perspectiveSessionId: command.perspectiveSessionId,
      projectId: command.projectId,
      userId: command.userId,
      workflowRunId: command.workflowRunId,
      timestamp: new Date().toISOString(),
      status: 'running'
    }, true);

    if (expectedCount === 0) {
      await db.update(perspectiveSessions)
        .set({ status: 'completed', completedAt: new Date() })
        .where(eq(perspectiveSessions.id, command.perspectiveSessionId));
      return { sessionStatus: 'completed', bundle: null };
    }

    // 3. Execute in isolation with configurable concurrency
    // For simplicity, we use sequential execution here to respect resource constraints of local models (e.g. Ollama 12B)
    const MAX_CONCURRENCY = 1; // Explicit concurrency limit
    const results = [];
    const failedAssignmentIds: string[] = [];

    let completedCount = 0;
    let failedCount = 0;

    for (const row of assignmentsRows) {
      const assignment = row.assignment;
      const connection = row.connection;

      await this.publisher.publish({
        type: 'specialist_started',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        assignmentId: assignment.id,
        externalAgentId: connection.externalAgentId,
        timestamp: new Date().toISOString(),
        status: 'running'
      }, true);

      try {
        if (connection.status !== 'available') {
          throw new Error(`EXTERNAL_AGENT_UNAVAILABLE: Agent ${connection.externalAgentId} is not available.`);
        }

        const agentRunId = randomUUID();
        const sessionKey = `agent:${connection.externalAgentId}:perspective:${command.perspectiveSessionId}:${agentRunId}`;

        // 4. Run assigned specialist
        const result = await this.specialistRunner.execute({
          assignmentId: assignment.id,
          projectId: command.projectId,
          userId: command.userId,
          baseRevisionId: command.baseRevisionId,
          changeRequestId: command.workflowRunId || command.perspectiveSessionId, // Using session ID as fallback for MVP if no workflow
          input: command.requestText,
          forcedAgentRunId: agentRunId,
          forcedSessionKey: sessionKey,
          perspectiveSessionId: command.perspectiveSessionId
        });

        completedCount++;
        results.push(result);

        await this.publisher.publish({
          type: 'specialist_completed',
          perspectiveSessionId: command.perspectiveSessionId,
          projectId: command.projectId,
          userId: command.userId,
          agentRunId,
          assignmentId: assignment.id,
          externalAgentId: connection.externalAgentId,
          timestamp: new Date().toISOString(),
          status: 'completed'
        }, true);

      } catch (error: any) {
        failedCount++;
        failedAssignmentIds.push(assignment.id);

        await this.publisher.publish({
          type: 'specialist_failed',
          perspectiveSessionId: command.perspectiveSessionId,
          projectId: command.projectId,
          userId: command.userId,
          assignmentId: assignment.id,
          externalAgentId: connection.externalAgentId,
          timestamp: new Date().toISOString(),
          status: 'failed',
          details: { error: error.message }
        }, true);
      }

      // Update counters incrementally
      await db.update(perspectiveSessions)
        .set({
          completedSpecialistCount: completedCount,
          failedSpecialistCount: failedCount,
        })
        .where(eq(perspectiveSessions.id, command.perspectiveSessionId));
    }

    await this.publisher.publish({
      type: 'specialists_completed',
      perspectiveSessionId: command.perspectiveSessionId,
      projectId: command.projectId,
      userId: command.userId,
      timestamp: new Date().toISOString(),
      status: 'success'
    });

    // 5. Compute Final Status based on Policy
    const requiredFailed = assignmentsRows.some(r => r.assignment.required && failedAssignmentIds.includes(r.assignment.id));
    const optionalFailed = assignmentsRows.some(r => !r.assignment.required && failedAssignmentIds.includes(r.assignment.id));

    let finalStatus: 'completed' | 'partially_completed' | 'failed' = 'completed';
    if (requiredFailed) {
      finalStatus = 'failed';
    } else if (optionalFailed) {
      finalStatus = 'partially_completed';
    }

    await db.update(perspectiveSessions)
      .set({ status: finalStatus, completedAt: new Date() })
      .where(eq(perspectiveSessions.id, command.perspectiveSessionId));

    if (finalStatus === 'failed') {
      await this.publisher.publish({
        type: 'perspective_session_failed',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        timestamp: new Date().toISOString(),
        status: 'failed'
      }, true);
    }

    // 6. Mechanical Consolidation
    await this.publisher.publish({
      type: 'consolidation_started',
      perspectiveSessionId: command.perspectiveSessionId,
      projectId: command.projectId,
      userId: command.userId,
      timestamp: new Date().toISOString(),
      status: 'running'
    });

    // Fetch saved perspectives to ensure we pass the DB records
    const savedPerspectives = await db.query.specialistPerspectives.findMany({
      where: (p, { eq }) => eq(p.perspectiveSessionId, command.perspectiveSessionId)
    });

    const assignmentRowsForConsolidator = assignmentsRows.map(r => ({
      id: r.assignment.id,
      externalAgentId: r.connection.externalAgentId,
      required: r.assignment.required
    }));

    const { bundle, inputHash } = this.consolidator.consolidate(
      command.perspectiveSessionId,
      command.baseRevisionId,
      savedPerspectives as any[], // cast to match the row format
      assignmentRowsForConsolidator,
      failedAssignmentIds
    );

    // Save bundle
    await db.insert(mechanicalPerspectiveBundles).values({
      perspectiveSessionId: command.perspectiveSessionId,
      baseRevisionId: command.baseRevisionId,
      algorithmVersion: this.consolidator.algorithmVersion,
      inputHash,
      resultJson: bundle as any
    });

    await this.publisher.publish({
      type: 'consolidation_completed',
      perspectiveSessionId: command.perspectiveSessionId,
      projectId: command.projectId,
      userId: command.userId,
      timestamp: new Date().toISOString(),
      status: 'completed',
      details: { algorithmVersion: this.consolidator.algorithmVersion }
    }, true);

    return { sessionStatus: finalStatus, bundle };
  }
}
