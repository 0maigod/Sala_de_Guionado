import React from 'react';

export function WorkflowFailurePanel({ error, technicalDetails }: { error: string, technicalDetails?: any }) {
  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm my-4">
      <div className="flex">
        <div className="flex-shrink-0">
          <span className="text-red-500 text-xl" aria-hidden="true">⚠️</span>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-800">
            Error en el Pipeline de Gobernanza
          </h3>
          <div className="mt-2 text-sm text-red-700 font-mono whitespace-pre-wrap">
            <p>{error}</p>
            {technicalDetails && (
              <details className="mt-4 p-2 bg-red-100 rounded border border-red-200 cursor-pointer">
                <summary className="font-bold text-xs select-none">Detalles Técnicos (DEV)</summary>
                <div className="mt-2 text-xs overflow-x-auto select-text cursor-auto">
                  <pre>{JSON.stringify(technicalDetails, null, 2)}</pre>
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
