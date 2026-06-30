import React from 'react';
import { SpecialistPerspectiveViewModel } from './WritersRoomWorkflowViewModel';

export function SpecialistPerspectiveCard({ perspective }: { perspective: SpecialistPerspectiveViewModel }) {
  return (
    <div className="border border-indigo-200 rounded-md bg-white overflow-hidden shadow-sm flex flex-col">
      <div className="bg-indigo-50 border-b border-indigo-100 p-2 flex justify-between items-center">
        <span className="font-bold text-indigo-900 text-sm">🕵️ {perspective.agentProfile}</span>
        <span className="text-xs bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full">{perspective.focusArea}</span>
      </div>
      <div className="p-3 text-sm flex-1 space-y-3">
        <div>
          <strong className="text-gray-700 text-xs uppercase tracking-wider block mb-1">Findings</strong>
          <ul className="list-disc pl-4 text-gray-600 space-y-1">
            {perspective.findings?.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </div>
        {perspective.risks && perspective.risks.length > 0 && (
          <div>
            <strong className="text-red-700 text-xs uppercase tracking-wider block mb-1">Risks</strong>
            <ul className="list-disc pl-4 text-red-600 space-y-1">
              {perspective.risks.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
