import React from 'react';
import { WorkflowProgressViewModel } from './WritersRoomWorkflowViewModel';

export function WorkflowProgress({ state }: { state: WorkflowProgressViewModel }) {
  const isFailed = state.status === 'failed';
  const isRunning = state.status === 'running';

  return (
    <div className={`p-4 rounded-md border ${isFailed ? 'border-red-300 bg-red-50' : 'border-blue-200 bg-blue-50'} mb-4`}>
      <div className="flex items-center space-x-2">
        {isRunning && (
          <div className="animate-spin h-4 w-4 border-2 border-blue-500 rounded-full border-t-transparent"></div>
        )}
        {isFailed && (
          <span className="text-red-500 font-bold">❌</span>
        )}
        {!isRunning && !isFailed && (
          <span className="text-green-500 font-bold">✓</span>
        )}
        <span className="font-semibold text-gray-800">
          Estado Actual: <span className="uppercase text-xs tracking-wider ml-2 bg-white px-2 py-1 rounded shadow-sm">{state.stage}</span>
        </span>
      </div>
      <div className="text-xs text-gray-500 mt-2">
        {state.workflowRunId && <span className="mr-4">Run ID: {state.workflowRunId}</span>}
        {state.proposalId && <span>Proposal ID: {state.proposalId}</span>}
      </div>
    </div>
  );
}
