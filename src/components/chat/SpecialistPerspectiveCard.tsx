import React from 'react';
import { SpecialistPerspectiveViewModel } from './WritersRoomWorkflowViewModel';

export function SpecialistPerspectiveCard({ perspective }: { perspective: SpecialistPerspectiveViewModel }) {
  return (
    <div className="border border-indigo-200 rounded-md bg-[var(--bg-primary)] overflow-hidden shadow-sm flex flex-col">
      <div className="bg-indigo-900/30 border-b border-indigo-500/30 p-2 flex justify-between items-center">
        <span className="font-bold text-indigo-300 text-sm">🕵️ {perspective.agentId || 'Especialista'}</span>
        <span className="text-xs bg-indigo-500/20 text-indigo-200 px-2 py-0.5 rounded-full">{perspective.discipline}</span>
      </div>
      <div className="p-3 text-sm flex-1 space-y-3">
        <div className="text-[var(--text-muted)] text-xs italic mb-2">
          {perspective.summary}
        </div>
        <div>
          <strong className="text-[var(--text-primary)] text-xs uppercase tracking-wider block mb-1">Findings</strong>
          <ul className="list-disc pl-4 text-[var(--text-secondary)] space-y-1">
            {perspective.findings?.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </div>
        {perspective.risks && perspective.risks.length > 0 && (
          <div>
            <strong className="text-red-400 text-xs uppercase tracking-wider block mb-1">Risks</strong>
            <ul className="list-disc pl-4 text-red-300 space-y-1">
              {perspective.risks.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        )}
        {perspective.alternatives && perspective.alternatives.length > 0 && (
          <div>
            <strong className="text-green-400 text-xs uppercase tracking-wider block mb-1">Alternatives</strong>
            <ul className="list-disc pl-4 text-green-300 space-y-1">
              {perspective.alternatives.map((a, i) => <li key={i}>{a}</li>)}
            </ul>
          </div>
        )}
        {perspective.evidence && perspective.evidence.length > 0 && (
          <div>
            <strong className="text-blue-400 text-xs uppercase tracking-wider block mb-1">Evidence</strong>
            <ul className="list-disc pl-4 text-blue-300 space-y-1">
              {perspective.evidence.map((ev, i) => (
                <li key={i}>
                  <span className="font-semibold">{ev.reference}:</span> {ev.claim}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
