import { db } from '../../../db';
import { projectAgentAssignments, externalAgentConnections, perspectiveSessions, specialistPerspectives, mechanicalPerspectiveBundles } from '../../../db/schema/agents';
import { eq, and } from 'drizzle-orm';
import { RunAssignedSpecialistUseCase } from './RunAssignedSpecialistUseCase';
import { WorkflowEventPublisher } from './WorkflowEventPublisher';
import { MechanicalPerspectiveConsolidator } from '../domain/MechanicalPerspectiveConsolidator';
import { randomUUID } from 'crypto';

class AsyncQueue {
  private queue: (() => Promise<void>)[] = [];
  private active = 0;
  constructor(public concurrency: number) {}

  async add<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          resolve(await task());
        } catch (e) {
          reject(e);
        }
      });
      this.tick();
    });
  }

  private tick() {
    if (this.active >= this.concurrency || this.queue.length === 0) return;
    this.active++;
    const task = this.queue.shift()!;
    task().finally(() => {
      this.active--;
      this.tick();
    });
  }
}
const globalSpecialistQueue = new AsyncQueue(parseInt(process.env.AI_MAX_CONCURRENCY || '1', 10));

export interface RunIsolatedSpecialistsCommand {
  perspectiveSessionId: string;
  projectId: string;
  baseRevisionId: string;
  requestText: string;
  workflowRunId?: string;
  userId: string;
  selectedAssignmentIds?: string[];
  signal?: AbortSignal;
  onEvent?: (event: any) => void;
}

export class RunIsolatedSpecialistsUseCase {
  private publisher = new WorkflowEventPublisher();
  private specialistRunner = new RunAssignedSpecialistUseCase();
  private consolidator = new MechanicalPerspectiveConsolidator();

  async execute(command: RunIsolatedSpecialistsCommand) {
    // 1. Load active specialist assignments
    let assignmentsRows = await db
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

    if (command.selectedAssignmentIds && command.selectedAssignmentIds.length > 0) {
      const selectedIds = command.selectedAssignmentIds;
      assignmentsRows = assignmentsRows.filter(r => selectedIds.includes(r.assignment.id));
      
      const foundIds = assignmentsRows.map(r => r.assignment.id);
      const missing = selectedIds.filter(id => !foundIds.includes(id));
      if (missing.length > 0) {
        throw new Error(`Los siguientes especialistas no están asignados o habilitados para el proyecto: ${missing.join(', ')}`);
      }
    }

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
    const results = [];
    const failedAssignmentIds: string[] = [];

    let completedCount = 0;
    let failedCount = 0;
    let isCancelled = false;

    // Use global queue to restrict total concurrent specialists across all users
    await Promise.all(assignmentsRows.map(row => {
      return globalSpecialistQueue.add(async () => {
        if (command.signal?.aborted) {
          isCancelled = true;
          return;
        }
        
        const assignment = row.assignment;
        const connection = row.connection;

        const ev = {
          type: 'specialist_started',
          perspectiveSessionId: command.perspectiveSessionId,
          projectId: command.projectId,
          userId: command.userId,
          assignmentId: assignment.id,
          externalAgentId: connection.externalAgentId,
          timestamp: new Date().toISOString(),
          status: 'running'
        };
        await this.publisher.publish(ev as any, true);
        if (command.onEvent) command.onEvent(ev as any);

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

          const evC = {
            type: 'specialist_completed',
            perspectiveSessionId: command.perspectiveSessionId,
            projectId: command.projectId,
            userId: command.userId,
            agentRunId,
            assignmentId: assignment.id,
            externalAgentId: connection.externalAgentId,
            timestamp: new Date().toISOString(),
            status: 'completed'
          };
          await this.publisher.publish(evC as any, true);
          if (command.onEvent) command.onEvent(evC as any);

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
      });
    }));

    if (isCancelled || command.signal?.aborted) {
      await db.update(perspectiveSessions)
        .set({ status: 'cancelled', completedAt: new Date() })
        .where(eq(perspectiveSessions.id, command.perspectiveSessionId));
      
      await this.publisher.publish({
        type: 'perspective_session_failed',
        perspectiveSessionId: command.perspectiveSessionId,
        projectId: command.projectId,
        userId: command.userId,
        timestamp: new Date().toISOString(),
        status: 'cancelled',
        details: { error: 'Aborted by user' }
      }, true);
      
      throw new Error('Aborted by user');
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
        status: 'failed',
        details: { error: 'Required specialist failed' }
      }, true);
      throw new Error('Specialist session failed due to required specialist failure');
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
