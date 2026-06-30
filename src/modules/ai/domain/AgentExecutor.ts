export interface AgentTaskRequest {
  projectId: string;
  changeRequestId: string;
  taskType: string;
  profile: string;
  modelProfile: string; // the name of the profile config to use (e.g., 'primary_analysis')
  effectiveModel?: string; // used internally after resolution
  baseRevisionId: string;
  systemPrompt: string;
  userPrompt: string;
  schemaVersion: string;
  jsonSchema: any;
  timeoutMs?: number;
}

export interface AgentTaskResult {
  rawResponse: string;
  normalizedResponse: any | null;
  validationStatus: 'success' | 'error';
  errorCode?: string;
  durationMs: number;
  model: string;
  provider: string;
}

export interface AgentExecutor {
  executeTask(request: AgentTaskRequest): Promise<AgentTaskResult>;
}
