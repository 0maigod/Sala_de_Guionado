'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import DirectionDraftFieldEditor from './DirectionDraftFieldEditor';
import { cn } from '@/lib/utils';
import { Copy, Archive, CheckCircle } from 'lucide-react';

interface Props {
  projectId: string;
  draft: any;
  explorationStatus: string;
  selectedDraftId?: string | null;
  onDuplicate: (draftId: string) => void;
  onSelect: (draftId: string) => void;
  onArchive: (draftId: string) => void;
}

export default function DirectionDraftColumn({ projectId, draft, explorationStatus, selectedDraftId, onDuplicate, onSelect, onArchive }: Props) {
  const isSelected = selectedDraftId === draft.id;
  const closedCount = draft.progress?.closedCount || 0;
  const isReady = closedCount === 8;
  const isEditable = !draft.archivedAt;

  return (
    <div className={cn(
      "flex flex-col w-[400px] shrink-0 border border-zinc-800 rounded-xl bg-zinc-950/50 overflow-hidden",
      isSelected && "ring-2 ring-blue-500 border-blue-500",
      draft.archivedAt && "opacity-50 grayscale"
    )}>
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex flex-col gap-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-sm font-bold text-zinc-100">{draft.title}</h3>
            <p className="text-xs text-zinc-400 mt-1">Status: {draft.status}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-xs font-medium px-2 py-1 rounded-full",
              isReady ? "bg-green-500/20 text-green-400" : "bg-zinc-800 text-zinc-300"
            )}>
              {closedCount}/8
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isEditable && (
            <>
              <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => onDuplicate(draft.id)}>
                <Copy className="w-3 h-3 mr-1" /> Duplicar
              </Button>
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-zinc-400 hover:text-red-400" onClick={() => onArchive(draft.id)}>
                <Archive className="w-3 h-3 mr-1" /> Archivar
              </Button>
              {isReady && explorationStatus !== 'direction_selected' && (
                <Button variant="default" size="sm" className="h-7 px-2 text-xs bg-blue-600 hover:bg-blue-500" onClick={() => onSelect(draft.id)}>
                  <CheckCircle className="w-3 h-3 mr-1" /> Seleccionar
                </Button>
              )}
            </>
          )}
          {isSelected && explorationStatus === 'direction_selected' && (
            <span className="text-xs font-semibold text-blue-400 flex items-center">
              <CheckCircle className="w-3 h-3 mr-1" /> Dirección Seleccionada
            </span>
          )}
        </div>
      </div>

      {/* Fields */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
        {draft.fields?.map((field: any) => (
          <DirectionDraftFieldEditor
            key={field.id}
            projectId={projectId}
            draftId={draft.id}
            field={field}
            isEditable={isEditable}
          />
        ))}
      </div>
    </div>
  );
}
