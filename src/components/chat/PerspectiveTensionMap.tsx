import React from 'react';
import { PerspectiveConsolidationViewModel } from './WritersRoomWorkflowViewModel';

export function PerspectiveTensionMap({ consolidation }: { consolidation: PerspectiveConsolidationViewModel }) {
  if (!consolidation) return null;

  return (
    <div className="bg-[var(--bg-primary)] border border-white/10 rounded-md p-4 shadow-sm text-sm">
      <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center">
        <span className="mr-2">🗺️</span> Mapa de Tensiones (Mecánico v{consolidation.thematicGroups ? '1.0' : '0'})
      </h3>

      {consolidation.agreements?.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-green-400 mb-2">🤝 Coincidencias ({consolidation.agreements.length})</h4>
          <div className="space-y-2">
            {consolidation.agreements.map((a, i) => (
              <div key={i} className="border-l-4 border-green-500 bg-white/5 p-2 rounded">
                <p className="text-[var(--text-secondary)] italic">"{a.description}"</p>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  Entre: {a.sourcePerspectiveId.substring(0,8)} y {a.targetPerspectiveId.substring(0,8)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {consolidation.tensions?.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-red-400 mb-2">⚠️ Tensiones u Oposiciones ({consolidation.tensions.length})</h4>
          <div className="space-y-2">
            {consolidation.tensions.map((t, i) => (
              <div key={i} className="border-l-4 border-red-500 bg-white/5 p-2 rounded">
                <p className="text-[var(--text-secondary)] italic">"{t.description}"</p>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  Entre: {t.sourcePerspectiveId.substring(0,8)} y {t.targetPerspectiveId.substring(0,8)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {consolidation.independentObservations?.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-blue-400 mb-2">📌 Observaciones Independientes ({consolidation.independentObservations.length})</h4>
          <div className="space-y-2">
            {consolidation.independentObservations.map((obs, i) => (
              <div key={i} className="border-l-4 border-blue-500 bg-white/5 p-2 rounded">
                <p className="font-medium text-[var(--text-secondary)]">{obs.agentId} ({obs.discipline})</p>
                <p className="text-[var(--text-muted)] italic">"{obs.summary}"</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {consolidation.missingAgents?.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-yellow-400 mb-2">⏳ Agentes Ausentes o Fallidos</h4>
          <div className="flex gap-2 flex-wrap">
            {consolidation.missingAgents.map((ma, i) => (
              <span key={i} className={`text-xs px-2 py-1 rounded border ${ma.required ? 'border-red-500/50 text-red-400' : 'border-yellow-500/50 text-yellow-400'}`}>
                {ma.externalAgentId} ({ma.required ? 'Requerido' : 'Opcional'})
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
