import React from 'react';
import Link from 'next/link';
import { RelationshipViewModel } from './RelationshipViewModel';
import { AlertCircle, FileEdit, Archive, RotateCcw, Check } from 'lucide-react';

interface RelationshipListProps {
  relationships: RelationshipViewModel[];
  onArchive: (draftId: string) => void;
  onRestore: (draftId: string) => void;
}

export function RelationshipList({ relationships, onArchive, onRestore }: RelationshipListProps) {
  
  if (relationships.length === 0) {
    return (
      <div className="p-8 text-center bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
        <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">Sin relaciones</h3>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">Todavía no creaste relaciones entre los personajes.</p>
      </div>
    );
  }

  const renderVisibleLinkStatus = (rel: RelationshipViewModel) => {
    if (!rel.visibleLink) return <span className="text-zinc-500 italic">Sin definir</span>;
    
    const { answerStatus, interactionMode } = rel.visibleLink;
    if (answerStatus === 'agreed_for_exploration' || (answerStatus === 'open' && interactionMode === 'leave_open')) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
          {answerStatus === 'open' ? 'Dejado abierto' : 'Acordado'}
        </span>
      );
    }
    if (answerStatus === 'needs_review') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
          Necesita revisión
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
        Borrador
      </span>
    );
  };

  return (
    <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
      <table className="min-w-full divide-y divide-zinc-300 dark:divide-zinc-700">
        <caption className="sr-only">Lista de Relaciones de Personajes</caption>
        <thead className="bg-zinc-50 dark:bg-zinc-800">
          <tr>
            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:pl-6">Personajes</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Vínculo visible</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Progreso</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Estado</th>
            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700 bg-white dark:bg-zinc-900">
          {relationships.map((rel) => (
            <tr key={rel.relationshipDraftId} className={rel.isArchived ? "opacity-60 bg-zinc-50 dark:bg-zinc-800/50" : ""}>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-zinc-900 dark:text-zinc-100 sm:pl-6">
                <div className="flex flex-col">
                  <span className={rel.firstCharacter.isArchived ? "line-through text-zinc-500" : ""}>
                    {rel.firstCharacter.name} {rel.firstCharacter.isArchived && "(Archivado)"}
                  </span>
                  <span className="text-zinc-400 mx-1">&</span>
                  <span className={rel.secondCharacter.isArchived ? "line-through text-zinc-500" : ""}>
                    {rel.secondCharacter.name} {rel.secondCharacter.isArchived && "(Archivado)"}
                  </span>
                </div>
              </td>
              <td className="px-3 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                <div className="flex flex-col gap-1">
                  {renderVisibleLinkStatus(rel)}
                  <span className="truncate max-w-xs" title={rel.visibleLink?.content || ''}>
                    {rel.visibleLink?.content || '---'}
                  </span>
                </div>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                {rel.progressCompleted} / {rel.progressTotal}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                {rel.isArchived ? 'Archivada' : rel.narrativeStatus === 'ready_for_next_stage' ? (
                  <div className="flex items-center text-green-600 dark:text-green-500" title="Lista para la siguiente etapa">
                    <Check className="w-5 h-5" />
                  </div>
                ) : rel.narrativeStatus === 'in_progress' ? 'En progreso' : 'Borrador'}
              </td>
              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                <div className="flex items-center justify-end gap-3">
                  {!rel.isEditable && rel.hasArchivedCharacter && !rel.isArchived && (
                    <span className="text-amber-600 dark:text-amber-400 flex items-center text-xs mr-2" title="No puede editarse porque uno de los personajes está archivado.">
                      <AlertCircle className="w-4 h-4 mr-1" aria-hidden="true" />
                      Bloqueada
                    </span>
                  )}
                  
                  <Link 
                    href={rel.editorUrl}
                    className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center"
                    aria-label={`Abrir relación entre ${rel.firstCharacter.name} y ${rel.secondCharacter.name}`}
                  >
                    <FileEdit className="w-4 h-4 mr-1" aria-hidden="true" /> Abrir
                  </Link>

                  {rel.isArchived ? (
                    <button
                      onClick={() => onRestore(rel.relationshipDraftId)}
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 flex items-center ml-2"
                      aria-label={`Restaurar relación`}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" aria-hidden="true" /> Restaurar
                    </button>
                  ) : (
                    <button
                      onClick={() => onArchive(rel.relationshipDraftId)}
                      className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-300 flex items-center ml-2"
                      aria-label={`Archivar relación`}
                    >
                      <Archive className="w-4 h-4 mr-1" aria-hidden="true" /> Archivar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
