export interface ExternalAgent {
  externalAgentId: string;
  displayName: string;
  workspaceId?: string;
  model?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  available: boolean;
}

export type AgentAvailability = 'available' | 'unavailable' | 'invalid';

export interface ExternalAgentCatalog {
  listAvailableAgents(): Promise<ExternalAgent[]>;
  getAgent(agentId: string): Promise<ExternalAgent | null>;
  checkAvailability(agentId: string): Promise<AgentAvailability>;
}
