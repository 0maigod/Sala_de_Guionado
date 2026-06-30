import React from 'react';
import { NarrativeProposalViewModel } from './WritersRoomWorkflowViewModel';

export function NarrativeProposalPanel({ proposal }: { proposal: NarrativeProposalViewModel }) {
  if (!proposal || !proposal.changes) return null;

  return (
    <div className="bg-white border-2 border-indigo-500 rounded-lg shadow-md overflow-hidden">
      <div className="bg-indigo-500 text-white p-3 flex justify-between items-center">
        <h3 className="font-bold">Propuesta Narrativa</h3>
        <span className="text-xs bg-indigo-700 px-2 py-1 rounded">ID: {proposal.id === 'temp' ? 'Generando...' : proposal.id.split('-')[0]}</span>
      </div>
      
      <div className="p-4 space-y-4">
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-sm font-semibold text-gray-700">Estado:</span>
          <span className="text-xs font-mono bg-gray-200 text-gray-800 px-2 py-1 rounded">
            {proposal.status.toUpperCase()}
          </span>
        </div>

        <h4 className="font-semibold text-gray-800 border-b pb-2">Cambios Estructurales Sugeridos</h4>
        
        <div className="space-y-4">
          {proposal.changes.map((change, idx) => {
            let actionColor = 'bg-gray-100 text-gray-800';
            if (change.action === 'create') actionColor = 'bg-green-100 text-green-800 border border-green-200';
            if (change.action === 'rewrite') actionColor = 'bg-blue-100 text-blue-800 border border-blue-200';
            if (change.action === 'remove') actionColor = 'bg-red-100 text-red-800 border border-red-200';
            if (change.action === 'reorder') actionColor = 'bg-yellow-100 text-yellow-800 border border-yellow-200';

            return (
              <div key={idx} className="border border-gray-200 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${actionColor}`}>
                    {change.action}
                  </span>
                  <span className="text-sm font-medium text-gray-700 uppercase tracking-wider">
                    {change.targetType}
                  </span>
                </div>
                
                <p className="text-sm font-semibold text-gray-800 mb-1">{change.intention}</p>
                <p className="text-sm text-gray-600 mb-3">{change.rationale}</p>
                
                {change.proposedContent && (
                  <div className="bg-gray-50 border border-gray-200 p-3 rounded-md text-sm font-mono whitespace-pre-wrap overflow-x-auto text-gray-700">
                    {typeof change.proposedContent === 'string' 
                      ? change.proposedContent 
                      : JSON.stringify(change.proposedContent, null, 2)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
