import React from 'react';
import { useRelationshipFieldAutosave } from './useRelationshipFieldAutosave';
import { Save, AlertTriangle, Check, RefreshCw } from 'lucide-react';

export function RelationshipSharedField({ 
  projectId, draftId, section, fieldData, isEditable, onSaveSuccess 
}: any) {
  const {
    localContent, saveState, conflictData, currentAnswerStatus, currentProvenance,
    handleChange, handleBlur, resolveConflict, saveAction
  } = useRelationshipFieldAutosave({
    projectId, draftId, initialData: fieldData, isEditable, onSaveSuccess
  });

  return (
    <div className="flex flex-col gap-4" id={section.key}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 uppercase tracking-wider text-sm">{section.label}</h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{section.description}</p>
        </div>
        <div className="flex items-center gap-3">
          {saveState === 'saving' && <span className="text-xs text-zinc-500 flex items-center"><RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Guardando...</span>}
          {saveState === 'saved' && <span className="text-xs text-green-600 flex items-center"><Check className="w-3 h-3 mr-1" /> Guardado</span>}
          {saveState === 'dirty' && <span className="text-xs text-amber-600">Cambios sin guardar</span>}
          {saveState === 'error' && <span className="text-xs text-red-600 flex items-center"><AlertTriangle className="w-3 h-3 mr-1" /> Error al guardar</span>}
          
          {currentAnswerStatus === 'agreed_for_exploration' && (
             <span className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded">Acordado</span>
          )}
          {currentAnswerStatus === 'needs_review' && (
             <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-1 rounded">Necesita revisión ({currentProvenance})</span>
          )}
        </div>
      </div>

      {saveState === 'conflicted' && conflictData && (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md border border-red-200 dark:border-red-800 flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-red-800 dark:text-red-400">Conflicto de versión</h4>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                Otro usuario o proceso (ej. IA) modificó este campo. Tu versión no se ha guardado para evitar sobrescribir los cambios.
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-zinc-500 uppercase">Versión guardada más reciente</span>
              <div className="p-3 bg-white dark:bg-zinc-950 rounded border border-zinc-200 dark:border-zinc-800 text-sm opacity-70">
                {conflictData.latestServerContent}
              </div>
              <button 
                onClick={() => resolveConflict('use_server')}
                className="mt-2 text-xs bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 py-1.5 rounded transition-colors"
              >
                Usar versión guardada (Descartar local)
              </button>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-zinc-500 uppercase">Tu versión local</span>
              <div className="p-3 bg-white dark:bg-zinc-950 rounded border border-zinc-200 dark:border-zinc-800 text-sm">
                {localContent}
              </div>
              <button 
                onClick={() => resolveConflict('keep_mine', conflictData.latestServerVersionId)}
                className="mt-2 text-xs bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 text-indigo-900 dark:text-indigo-300 py-1.5 rounded transition-colors"
                title="Creará una nueva versión usando tu texto, tomando la versión del servidor como base histórica."
              >
                Conservar mi versión (Forzar guardado)
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`bg-zinc-50 dark:bg-zinc-900 border rounded-md p-4 transition-colors ${saveState === 'conflicted' ? 'border-red-300 opacity-50 pointer-events-none' : 'border-zinc-200 dark:border-zinc-800'}`}>
         <textarea 
           disabled={!isEditable || saveState === 'conflicted'}
           className="w-full bg-transparent border-0 focus:ring-0 resize-none min-h-[100px] text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 outline-none"
           placeholder="Escribe aquí..."
           value={localContent}
           onChange={(e) => handleChange(e.target.value)}
           onBlur={handleBlur}
         />
      </div>

      {isEditable && saveState !== 'conflicted' && (
        <div className="flex justify-end gap-3 mt-1">
          <button 
            onClick={() => saveAction('leave-open')}
            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 px-3 py-1.5 rounded transition-colors"
          >
            Dejar abierta
          </button>
          <button 
            onClick={() => saveAction('agree')}
            className="text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded shadow-sm transition-colors"
          >
            Acordar para esta exploración
          </button>
        </div>
      )}
    </div>
  );
}
