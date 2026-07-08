export type ChatStreamEvent = 
  | { type: 'turn.started'; turnId: string; }
  | { type: 'agent.started'; profile: string; }
  | { type: 'agent.completed'; profile: string; result: any; }
  | { type: 'agent.failed'; profile: string; error: string; }
  | { type: 'analysis.progress'; message: string; }
  | { type: 'text.delta'; text: string; }
  | { type: 'artifact.created'; artifactType: 'change_request' | 'impact_report' | 'change_proposal' | 'proposal_evaluation' | 'field_candidate'; artifactId: string; payload?: any; }
  | { type: 'warning'; message: string; }
  | { type: 'turn.completed'; turnId: string; }
  | { type: 'turn.cancelled'; turnId: string; }
  | { type: 'turn.failed'; turnId: string; error: string; technicalDetails?: any; }
  | WorkflowProgressEvent;

export type WritersRoomProgressStage =
  | "request_received"
  | "impact_resolving"
  | "specialists_started"
  | "specialist_completed"
  | "specialists_completed"
  | "perspectives_consolidating"
  | "perspectives_consolidated"
  | "showrunner_started"
  | "showrunner_completed"
  | "proposal_compiling"
  | "proposal_ready"
  | "quality_evaluating"
  | "quality_evaluated"
  | "dry_run_started"
  | "dry_run_completed"
  | "dry_run_failed"
  | "agent_output_validation_failed"
  | "agent_output_repair_started"
  | "agent_output_repair_succeeded"
  | "agent_output_repair_failed"
  | "failed";

export interface WorkflowProgressEvent {
  type: "workflow.progress";
  workflowRunId?: string; // Temporarily optional until we fully move to single runs
  changeRequestId?: string;
  perspectiveSessionId?: string;
  perspectiveId?: string;
  showrunnerRunId?: string;
  proposalId?: string;
  agentId?: string;
  stage: WritersRoomProgressStage;
  status: "pending" | "running" | "completed" | "failed";
  occurredAt: string;
  payload?: unknown;
  technicalDetails?: any;
}

