'use client';

import React, { useState } from 'react';
import { useNarrativeDirectionFieldAutosave, FieldStatus, FieldInteractionMode, FieldProvenance } from './useNarrativeDirectionFieldAutosave';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface Props {
  projectId: string;
  draftId: string;
  field: any;
  isEditable: boolean;
}

const statusColors: Record<FieldStatus, string> = {
  open: 'border-zinc-800',
  proposed_by_room: 'border-blue-500/50',
  answered_by_user: 'border-zinc-500',
  agreed_for_exploration: 'border-green-500/50',
  needs_review: 'border-orange-500/50',
  discarded: 'border-red-500/50',
};

export default function DirectionDraftFieldEditor({ projectId, draftId, field, isEditable }: Props) {
  const latestVersion = field.latestVersion;
  const initialData = {
    fieldId: field.id,
    serverVersionId: latestVersion?.id || null,
    content: latestVersion?.content || '',
    answerStatus: (latestVersion?.answerStatus || 'open') as FieldStatus,
    interactionMode: (latestVersion?.interactionMode || 'manual') as FieldInteractionMode,
    provenance: (latestVersion?.provenance || 'unknown') as FieldProvenance,
  };

  const {
    content,
    isSaving,
    error,
    onChangeContent,
    updateStatus,
    currentStatus,
    currentMode
  } = useNarrativeDirectionFieldAutosave(projectId, draftId, initialData, isEditable);

  return (
    <div className={cn("p-3 rounded-lg border bg-zinc-900/50 flex flex-col gap-2", statusColors[currentStatus])}>
      <div className="flex justify-between items-center">
        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{field.sectionKey.replace(/_/g, ' ')}</h4>
        <div className="flex items-center gap-2">
          {isSaving && <span className="text-[10px] text-zinc-500">Guardando...</span>}
          {error && <span className="text-[10px] text-red-500" title={error}>Error</span>}
          <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-zinc-800 text-zinc-300">
            {currentStatus}
          </span>
        </div>
      </div>
      
      <textarea
        className="w-full min-h-[100px] text-sm bg-zinc-950 border border-zinc-800 rounded p-2 text-zinc-200 resize-y outline-none focus:border-zinc-600 disabled:opacity-50"
        value={content}
        onChange={(e) => onChangeContent(e.target.value)}
        disabled={!isEditable}
        placeholder={currentMode === 'leave_open' ? 'Campo dejado abierto' : 'Escribe aquí...'}
      />

      {isEditable && (
        <div className="flex flex-wrap gap-2 mt-1">
          {currentStatus !== 'agreed_for_exploration' && (
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-7"
              onClick={() => updateStatus('agreed_for_exploration', 'manual', initialData.provenance)}
            >
              Cerrar (Acordado)
            </Button>
          )}
          {currentMode !== 'leave_open' && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs h-7 text-zinc-400 hover:text-zinc-200"
              onClick={() => updateStatus('open', 'leave_open', 'user')}
            >
              Dejar Abierto
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
