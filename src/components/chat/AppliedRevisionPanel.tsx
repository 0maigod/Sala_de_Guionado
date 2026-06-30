import React from 'react';

export function AppliedRevisionPanel({ proposal }: { proposal: any }) {
  if (!proposal || proposal.status !== 'applied') return null;

  return (
    <div className="bg-emerald-50 border-2 border-emerald-300 rounded-lg shadow-sm overflow-hidden mt-6">
      <div className="bg-emerald-100 border-b border-emerald-200 p-3 flex justify-between items-center">
        <h3 className="font-bold text-emerald-900 flex items-center">
          <span className="mr-2">🎉</span> Propuesta Aplicada Correctamente
        </h3>
        <span className="text-xs bg-emerald-200 text-emerald-800 px-2 py-1 rounded font-mono font-medium">
          NUEVA REVISIÓN
        </span>
      </div>
      
      <div className="p-4 space-y-4 text-emerald-800">
        <p>
          Los cambios se han consolidado en el canon narrativo del proyecto.
        </p>
        
        {/* We can expand this later to fetch real old/new revision numbers. */}
        <div className="bg-white/50 border border-emerald-200 p-4 rounded-md">
          <p className="font-mono text-sm">Estado: Aplicado y Auditable</p>
          <p className="text-xs text-emerald-600 mt-2 italic">Refresca la página para seguir viendo los cambios en el editor principal.</p>
        </div>
      </div>
    </div>
  );
}
