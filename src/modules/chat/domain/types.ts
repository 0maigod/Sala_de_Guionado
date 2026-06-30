export type ChatTurnIntent = 
  | 'conversation' 
  | 'explain-canon' 
  | 'analyze-impact' 
  | 'request-change' 
  | 'generate-proposal' 
  | 'evaluate-proposal' 
  | 'unknown';

export type ChatIntentSource = 'ui' | 'deterministic' | 'llm';

export interface ChatMessageData {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatArtifactData {
  type: 'change_request' | 'impact_report' | 'change_proposal' | 'proposal_evaluation';
  id: string;
}
