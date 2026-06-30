import { WritersRoomProgressStage } from '@/modules/chat/contracts/events';

export interface WorkflowProgressViewModel {
  stage: WritersRoomProgressStage;
  status: 'pending' | 'running' | 'completed' | 'failed';
  workflowRunId?: string;
  changeRequestId?: string;
  proposalId?: string;
}

export interface SpecialistPerspectiveViewModel {
  agentProfile: string;
  focusArea: string;
  findings: string[];
  risks: string[];
  suggestions: string[];
}

export interface PerspectiveConsolidationViewModel {
  items: any[]; // TODO: Define specific consolidation item type
}

export interface ShowrunnerDecisionViewModel {
  editorialDecision: string;
  dispositions: {
    agentProfile: string;
    focusArea: string;
    status: 'adopted' | 'rejected' | 'conserved_as_tension';
    reasoning: string;
  }[];
}

export interface ProposedNarrativeChange {
  targetReference?: string;
  targetType: 'scene' | 'character' | 'fact' | 'relationship' | 'structure';
  action: 'create' | 'rewrite' | 'remove' | 'reorder';
  intention: string;
  proposedContent?: any;
  rationale: string;
}

export interface NarrativeProposalViewModel {
  id: string;
  status: string; // 'draft', 'approved_for_dry_run', 'rejected', 'applied'
  changes: ProposedNarrativeChange[];
}

export interface DryRunResultViewModel {
  success: boolean;
  warnings: string[];
  blockingConflicts: string[];
  operationsCount: number;
  operations: {
    entityType: string;
    entityId: string | null;
    operation: string;
    expectedVersionId: string | null;
    validationStatus: string;
    reason?: string;
    diff?: {
      before: string;
      after: string;
    };
  }[];
}

export interface WritersRoomWorkflowViewModel {
  progress: WorkflowProgressViewModel;
  perspectives: SpecialistPerspectiveViewModel[];
  consolidation?: PerspectiveConsolidationViewModel;
  showrunnerDecision?: ShowrunnerDecisionViewModel;
  proposal?: NarrativeProposalViewModel;
  dryRun?: DryRunResultViewModel;
  error?: string;
  technicalDetails?: any;
}
