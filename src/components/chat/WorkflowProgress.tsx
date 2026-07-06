import React from 'react';
import { WorkflowProgressViewModel } from './WritersRoomWorkflowViewModel';

export function WorkflowProgress({ state }: { state: WorkflowProgressViewModel }) {
  const isFailed = state.status === 'failed';
  const isRunning = state.status === 'running';

  const getStageMessage = (stage: string, isFailed: boolean) => {
    if (isFailed) return "No pudimos completar esta respuesta. Tu trabajo sigue guardado.";
    
    switch (stage) {
      case 'agent_output_repair_started':
        return "Ajustando la respuesta para continuar...";
      case 'agent_output_validation_failed':
        return "Validando la respuesta de la Sala...";
      case 'request_received':
        return "Iniciando análisis...";
      case 'specialists_started':
        return "Especialistas trabajando...";
      case 'showrunner_started':
        return "Showrunner tomando decisiones...";
      case 'proposal_ready':
        return "Propuesta lista para revisión";
      default:
        return stage.replace(/_/g, ' ');
    }
  };

  const isRepairing = state.stage === 'agent_output_repair_started' || state.stage === 'agent_output_validation_failed';

  return (
    <div className={`p-4 rounded-md border ${isFailed ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/10 text-[var(--accent-red)]' : isRepairing ? 'border-amber-500/30 bg-amber-500/10 text-amber-500' : 'border-[var(--glass-border)] bg-[var(--glass-bg)]'} mb-4`}>
      <div className="flex items-center space-x-2">
        {isRunning && (
          <div className={`animate-spin h-4 w-4 border-2 rounded-full border-t-transparent ${isRepairing ? 'border-amber-500' : 'border-blue-500'}`}></div>
        )}
        {isFailed && (
          <span className="font-bold">❌</span>
        )}
        {!isRunning && !isFailed && (
          <span className="text-green-500 font-bold">✓</span>
        )}
        <span className="font-medium text-sm">
          {getStageMessage(state.stage, isFailed)}
        </span>
      </div>
      <div className="text-xs text-gray-500 mt-2">
        {state.workflowRunId && <span className="mr-4">Run ID: {state.workflowRunId}</span>}
        {state.proposalId && <span>Proposal ID: {state.proposalId}</span>}
      </div>
    </div>
  );
}
