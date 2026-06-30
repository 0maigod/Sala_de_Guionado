import React from 'react';
import { PerspectiveConsolidationViewModel } from './WritersRoomWorkflowViewModel';

export function PerspectiveTensionMap({ consolidation }: { consolidation: PerspectiveConsolidationViewModel }) {
  if (!consolidation || !consolidation.items || consolidation.items.length === 0) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-md p-4 shadow-sm">
      <h3 className="font-bold text-gray-800 mb-3 flex items-center">
        <span className="mr-2">🗺️</span> Mapa de Tensiones (Mecánico)
      </h3>
      <div className="space-y-3">
        {consolidation.items.map((item, idx) => {
          let badgeColor = 'bg-gray-100 text-gray-800';
          let borderLeft = 'border-l-gray-300';
          
          if (item.status === 'conflict') {
            badgeColor = 'bg-red-100 text-red-800';
            borderLeft = 'border-l-red-400';
          } else if (item.status === 'coincidence') {
            badgeColor = 'bg-green-100 text-green-800';
            borderLeft = 'border-l-green-400';
          }

          return (
            <div key={idx} className={`border-l-4 ${borderLeft} bg-gray-50 p-3 text-sm rounded-r-md flex flex-col`}>
              <div className="flex justify-between items-start mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeColor}`}>
                  {item.status.toUpperCase()}
                </span>
                <span className="text-xs text-gray-500 font-mono">{item.impactType}</span>
              </div>
              <p className="text-gray-700 italic mb-2">"{item.evidence}"</p>
              <div className="flex gap-2 flex-wrap">
                 {item.profile && <span className="text-xs bg-white border px-1.5 py-0.5 rounded text-gray-600">{item.profile}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
