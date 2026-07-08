"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import StoryPlan from '@/components/layout/StoryPlan';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';
import { RelationshipList } from '@/components/relationships/RelationshipList';
import { RelationshipMap } from '@/components/relationships/RelationshipMap';
import { RelationshipViewModel } from '@/components/relationships/RelationshipViewModel';

export default function RelationshipsListPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = (params?.id || params?.projectId) as string;
  
  const [relationships, setRelationships] = useState<RelationshipViewModel[]>([]);
  const [characters, setCharacters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newCharA, setNewCharA] = useState('');
  const [newCharB, setNewCharB] = useState('');

  useEffect(() => {
    fetchRelationships();
  }, [projectId]);

  const fetchRelationships = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/relationship-drafts`);

      if (res.ok) {
        const data = await res.json();
        
        setCharacters(data.characters.map((c: any) => ({
          id: c.id,
          name: c.provisionalName,
          isArchived: !!c.archivedAt
        })));

        // Transform the raw API response into RelationshipViewModel if needed
        const viewModels: RelationshipViewModel[] = data.relationships.map((d: any) => {
          const firstChar = data.characters.find((c: any) => c.id === d.firstCharacterDraftId);
          const secondChar = data.characters.find((c: any) => c.id === d.secondCharacterDraftId);
          
          return {
            projectId,
            relationshipDraftId: d.id,
            firstCharacter: {
              id: d.firstCharacterDraftId,
              name: firstChar?.provisionalName || 'Desconocido',
              isArchived: !!firstChar?.archivedAt
            },
            secondCharacter: {
              id: d.secondCharacterDraftId,
              name: secondChar?.provisionalName || 'Desconocido',
              isArchived: !!secondChar?.archivedAt
            },
            isArchived: !!d.archivedAt,
            hasArchivedCharacter: !!firstChar?.archivedAt || !!secondChar?.archivedAt,
            isEditable: !d.archivedAt && !firstChar?.archivedAt && !secondChar?.archivedAt,
            narrativeStatus: d.status,
            progressCompleted: d.status === 'ready_for_next_stage' ? 8 : (d.progress || 0),
            progressTotal: 8,
            editorUrl: `/projects/${projectId}/relationships/${d.id}`,
            visibleLink: d.visibleLink ? { content: d.visibleLink.content } : undefined
          };
        });

        setRelationships(viewModels);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (id: string) => {
    // Implement archive logic
    console.log("Archiving", id);
  };

  const handleRestore = async (id: string) => {
    // Implement restore logic
    console.log("Restoring", id);
  };

  const handleCreate = async () => {
    if (!newCharA || !newCharB || newCharA === newCharB) return;
    try {
      const res = await fetch(`/api/projects/${projectId}/relationship-drafts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charAId: newCharA, charBId: newCharB })
      });
      if (res.ok) {
        setIsCreating(false);
        setNewCharA('');
        setNewCharB('');
        fetchRelationships();
      } else {
        const err = await res.json();
        alert(err.error || 'Error al crear la relación');
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <AppLayout 
        leftPanel={<StoryPlan />}
        rightPanel={<div className="p-8 text-[var(--text-secondary)]">El Writers Room está esperando...</div>}
      >
        <div className="p-8 text-[var(--text-secondary)]">Cargando mapa de relaciones...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      leftPanel={<StoryPlan />}
      rightPanel={<WritersRoomChat projectId={projectId} hideGovernance={true} targetName="Mapa de Relaciones" defaultIntent="conversation" />}
    >
      <div className="flex flex-col h-full bg-zinc-50 dark:bg-zinc-950">
        <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Mapa de Relaciones</h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Visualiza y edita los vínculos no canónicos entre tus personajes.
              </p>
            </div>
            <button 
              onClick={() => setIsCreating(!isCreating)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nueva Relación
            </button>
          </div>
        </div>

        {isCreating && (
          <div className="bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-900 px-8 py-4 flex gap-4 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-indigo-900 dark:text-indigo-300">Personaje A</label>
              <select value={newCharA} onChange={e => setNewCharA(e.target.value)} className="border border-indigo-200 dark:border-indigo-800 rounded bg-white dark:bg-zinc-900 px-3 py-1.5 text-sm w-48">
                <option value="">Seleccionar...</option>
                {characters.filter(c => !c.isArchived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-indigo-900 dark:text-indigo-300">Personaje B</label>
              <select value={newCharB} onChange={e => setNewCharB(e.target.value)} className="border border-indigo-200 dark:border-indigo-800 rounded bg-white dark:bg-zinc-900 px-3 py-1.5 text-sm w-48">
                <option value="">Seleccionar...</option>
                {characters.filter(c => !c.isArchived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <button 
              onClick={handleCreate}
              disabled={!newCharA || !newCharB || newCharA === newCharB}
              className="px-4 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Vincular
            </button>
            <button 
              onClick={() => setIsCreating(false)}
              className="px-4 py-1.5 bg-transparent text-indigo-600 dark:text-indigo-400 text-sm font-medium rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
            >
              Cancelar
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-8">
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 flex justify-center items-center overflow-visible min-h-[600px]">
             <RelationshipMap characters={characters} relationships={relationships} />
          </div>

          <div>
             <RelationshipList 
               relationships={relationships} 
               onArchive={handleArchive} 
               onRestore={handleRestore} 
             />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
