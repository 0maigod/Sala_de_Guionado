import React from 'react';
import { ShowrunnerDecisionViewModel } from './WritersRoomWorkflowViewModel';

export function ShowrunnerDecisionPanel({ decision }: { decision: ShowrunnerDecisionViewModel }) {
  return (
    <div className="bg-slate-800 text-slate-100 rounded-lg overflow-hidden shadow-md">
      <div className="p-4 border-b border-slate-700 bg-slate-900 flex items-center justify-between">
        <h3 className="font-bold text-lg flex items-center">
          <span className="mr-2">🎬</span> Decisión Editorial (VONCLO)
        </h3>
        <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded text-slate-400">SHOWRUNNER</span>
      </div>
      
      <div className="p-5">
        <div className="mb-6">
          <h4 className="text-sm uppercase tracking-wider text-slate-400 font-semibold mb-2">Veredicto</h4>
          <p className="text-slate-200 leading-relaxed bg-slate-900/50 p-3 rounded-md border border-slate-700">
            {decision.editorialDecision}
          </p>
        </div>

        <div>
          <h4 className="text-sm uppercase tracking-wider text-slate-400 font-semibold mb-3">Disposiciones sobre Perspectivas</h4>
          <div className="space-y-3">
            {decision.dispositions.map((disp, idx) => {
              let statusColor = 'text-slate-300';
              let badgeColor = 'bg-slate-700';
              if (disp.status === 'adopted') {
                 statusColor = 'text-green-400';
                 badgeColor = 'bg-green-900/40 border border-green-700';
              } else if (disp.status === 'rejected') {
                 statusColor = 'text-red-400';
                 badgeColor = 'bg-red-900/40 border border-red-700';
              } else if (disp.status === 'conserved_as_tension') {
                 statusColor = 'text-amber-400';
                 badgeColor = 'bg-amber-900/40 border border-amber-700';
              }

              return (
                <div key={idx} className="bg-slate-800 border border-slate-700 p-3 rounded-md">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm">{disp.agentProfile} <span className="text-slate-500 font-normal">({disp.focusArea})</span></span>
                    <span className={`text-xs px-2 py-0.5 rounded-full uppercase tracking-wider font-medium ${statusColor} ${badgeColor}`}>
                      {disp.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 italic">"{disp.reasoning}"</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
