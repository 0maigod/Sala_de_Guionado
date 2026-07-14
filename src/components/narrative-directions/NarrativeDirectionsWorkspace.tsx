'use client';

import React, { useState } from 'react';
import { useNarrativeDirectionsWorkspace } from './useNarrativeDirectionsWorkspace';
import DirectionDraftColumn from './DirectionDraftColumn';
import { Button } from '@/components/ui/button';
import { PlusCircle, Info } from 'lucide-react';

export default function NarrativeDirectionsWorkspace({ projectId }: { projectId: string }) {
  const { exploration, drafts, isLoading, error, createExploration, createDraft, duplicateDraft, refresh } = useNarrativeDirectionsWorkspace(projectId);
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);

  const handleCreateDraft = async () => {
    setIsCreatingDraft(true);
    try {
      await createDraft('Nueva Dirección Alternativa', drafts.length);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCreatingDraft(false);
    }
  };

  const handleSelect = async (draftId: string) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/narrative-directions/drafts/${draftId}/select`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientActionId: crypto.randomUUID() })
      });
      if (!res.ok) throw new Error('Error al seleccionar');
      refresh();
    } catch (e) {
      console.error(e);
      alert('No se pudo seleccionar la dirección');
    }
  };

  const handleArchive = async (draftId: string) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/narrative-directions/drafts/${draftId}/archive`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'archive' })
      });
      if (!res.ok) throw new Error('Error al archivar');
      refresh();
    } catch (e) {
      console.error(e);
      alert('No se pudo archivar la dirección');
    }
  };

  if (isLoading) {
    return <div className="flex h-full items-center justify-center text-zinc-500">Cargando espacio de trabajo...</div>;
  }

  if (error) {
    return <div className="flex h-full items-center justify-center text-red-500">Error: {error}</div>;
  }

  if (!exploration) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <h2 className="text-xl font-bold text-zinc-200 mb-2">Comienza la Exploración de Direcciones Narrativas</h2>
        <p className="text-zinc-400 mb-6 max-w-md">Inicia una nueva exploración para debatir, proponer y consolidar posibles caminos que puede tomar tu historia.</p>
        <Button onClick={() => createExploration('direcciones_v1', '1.0.0')} className="bg-blue-600 hover:bg-blue-500">
          Iniciar Exploración
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Exploration Header */}
      <div className="flex items-center justify-between mb-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl shrink-0">
        <div>
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
            Exploración Activa
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-normal">
              {exploration.status}
            </span>
          </h2>
          <p className="text-sm text-zinc-400 mt-1">Explora múltiples caminos para tu historia. Necesitas 8/8 campos acordados para seleccionar una dirección.</p>
        </div>
        
        {exploration.status === 'in_progress' && exploration.selectedDirectionDraftId && (
          <div className="flex items-center gap-2 text-sm text-orange-400 bg-orange-500/10 px-3 py-1.5 rounded-lg border border-orange-500/20">
            <Info className="w-4 h-4" /> La dirección seleccionada requiere revisión.
          </div>
        )}
      </div>

      {/* Horizontal Scroll Area for Drafts */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
        <div className="flex h-full gap-4 items-stretch min-w-max">
          {drafts.map(draft => (
            <DirectionDraftColumn 
              key={draft.id} 
              projectId={projectId} 
              draft={draft}
              explorationStatus={exploration.status}
              selectedDraftId={exploration.selectedDirectionDraftId}
              onDuplicate={(id) => duplicateDraft(id, draft.title + ' (Copia)')}
              onSelect={handleSelect}
              onArchive={handleArchive}
            />
          ))}

          {/* Add New Draft Column */}
          <div className="flex flex-col w-[300px] shrink-0 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/30 items-center justify-center p-6 text-center hover:bg-zinc-900/50 transition-colors">
            <Button 
              variant="ghost" 
              className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-zinc-200"
              onClick={handleCreateDraft}
              disabled={isCreatingDraft}
            >
              <PlusCircle className="w-8 h-8 opacity-50" />
              <span className="font-medium">Añadir Dirección Alternativa</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
