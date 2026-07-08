import { db } from '../../../db';
import { auditEvents } from '../../../db/schema/core';

export type WorkflowEventType =
  | 'perspective_session_started'
  | 'specialist_started'
  | 'specialist_completed'
  | 'specialist_failed'
  | 'specialists_completed'
  | 'consolidation_started'
  | 'showrunner_started'
  | 'showrunner_completed'
  | 'showrunner_failed'
  | 'proposal_compiling'
  | 'proposal_ready'
  | 'consolidation_completed'
  | 'perspective_session_failed'
  | 'agent_output_repair_started'
  | 'agent_output_repair_succeeded'
  | 'agent_output_repair_failed'
  | 'agent_output_validation_failed';

export interface WorkflowEvent {
  type: WorkflowEventType;
  workflowRunId?: string;
  perspectiveSessionId?: string;
  projectId: string;
  userId: string;
  agentRunId?: string;
  assignmentId?: string;
  externalAgentId?: string;
  timestamp: string;
  status: string;
  details?: Record<string, any>;
}

export class WorkflowEventPublisher {
  /**
   * Publishes an event to stdout as NDJSON and optionally persists it to audit_events.
   */
  async publish(event: WorkflowEvent, durable: boolean = false) {
    // NDJSON output for real-time progress / logs
    console.log(JSON.stringify(event));

    if (durable) {
      await db.insert(auditEvents).values({
        projectId: event.projectId,
        userId: event.userId, // Emulated system user
        action: event.type,
        details: {
          perspectiveSessionId: event.perspectiveSessionId,
          agentRunId: event.agentRunId,
          assignmentId: event.assignmentId,
          externalAgentId: event.externalAgentId,
          status: event.status,
          ...event.details
        }
      });
    }
  }
}
