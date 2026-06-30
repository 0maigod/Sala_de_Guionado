export interface DryRunOperationResult {
  operationId: string;
  targetType: string;
  targetId?: string;
  targetCode?: string;
  action: string;
  status: 'valid' | 'invalid' | 'conflict';
  before?: unknown;
  after?: unknown;
  reason?: string;
}

export interface DryRunWarning {
  message: string;
}

export interface DryRunConflict {
  message: string;
}

export interface DryRunResult {
  status: 'passed' | 'failed';
  operationCount: number;
  validOperationCount: number;
  warningCount: number;
  conflictCount: number;
  operations: DryRunOperationResult[];
  warnings: DryRunWarning[];
  conflicts: DryRunConflict[];
  canonMutated: boolean; // Must be false
}
