import React from 'react';
import { DryRunResultViewModel } from './WritersRoomWorkflowViewModel';

export function DryRunResultPanel({ dryRun }: { dryRun: DryRunResultViewModel }) {
  if (!dryRun) return null;

  return (
    <div className="bg-white border-2 border-purple-300 rounded-lg shadow-sm overflow-hidden mt-6">
      <div className="bg-purple-100 border-b border-purple-200 p-3 flex justify-between items-center">
        <h3 className="font-bold text-purple-900 flex items-center">
          <span className="mr-2">🔬</span> Resultado de Validación (Dry-Run)
        </h3>
        <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded font-mono font-medium">
          SIN MUTAR CANON
        </span>
      </div>
      
      <div className="p-4 space-y-4">
        
        <div className="flex gap-4">
          <div className={`flex-1 p-3 rounded text-center border ${dryRun.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            <div className="text-2xl font-bold">{dryRun.success ? '✓' : '✗'}</div>
            <div className="text-sm font-medium">{dryRun.success ? 'Validación Exitosa' : 'Falló Validación'}</div>
          </div>
          <div className="flex-1 p-3 rounded text-center bg-gray-50 border border-gray-200 text-gray-700">
            <div className="text-2xl font-bold">{dryRun.operationsCount}</div>
            <div className="text-sm font-medium">Operaciones</div>
          </div>
          <div className="flex-1 p-3 rounded text-center bg-yellow-50 border border-yellow-200 text-yellow-700">
            <div className="text-2xl font-bold">{dryRun.warnings?.length || 0}</div>
            <div className="text-sm font-medium">Advertencias</div>
          </div>
        </div>

        {dryRun.warnings && dryRun.warnings.length > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3">
            <h4 className="text-xs font-bold text-yellow-800 uppercase mb-1">Advertencias</h4>
            <ul className="list-disc pl-4 text-sm text-yellow-700">
              {dryRun.warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        )}

        {dryRun.blockingConflicts && dryRun.blockingConflicts.length > 0 && (
          <div className="bg-red-50 border-l-4 border-red-400 p-3">
            <h4 className="text-xs font-bold text-red-800 uppercase mb-1">Conflictos Bloqueantes</h4>
            <ul className="list-disc pl-4 text-sm text-red-700">
              {dryRun.blockingConflicts.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        )}

        <div>
          <h4 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-3 border-b pb-1">Operaciones Técnicas</h4>
          <div className="space-y-3">
            {dryRun.operations?.map((op, i) => (
              <div key={i} className="border border-gray-200 rounded-md overflow-hidden">
                <div className="bg-gray-50 p-2 border-b border-gray-200 flex justify-between items-center text-xs">
                  <span className="font-mono text-gray-600 bg-white border px-1 rounded">{op.entityId || 'NEW'}</span>
                  <div className="flex gap-2 items-center">
                    <span className="font-semibold uppercase text-gray-700">{op.entityType}</span>
                    <span className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-700">{op.operation}</span>
                    <span className={`px-1.5 py-0.5 rounded ${op.validationStatus === 'valid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {op.validationStatus}
                    </span>
                  </div>
                </div>
                {op.reason && (
                  <div className="bg-red-50 p-2 text-xs text-red-600 border-b border-gray-200">
                    <span className="font-bold">Causa:</span> {op.reason}
                  </div>
                )}
                {op.diff && (
                  <div className="flex divide-x divide-gray-200 text-sm font-mono">
                    <div className="flex-1 bg-red-50/30 p-3 overflow-x-auto">
                      <div className="text-xs text-red-400 mb-1 font-bold">ANTES:</div>
                      <div className="whitespace-pre-wrap text-gray-600">{op.diff.before || '(vacío)'}</div>
                    </div>
                    <div className="flex-1 bg-green-50/30 p-3 overflow-x-auto">
                      <div className="text-xs text-green-500 mb-1 font-bold">DESPUÉS:</div>
                      <div className="whitespace-pre-wrap text-gray-800">{op.diff.after || '(eliminado)'}</div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
