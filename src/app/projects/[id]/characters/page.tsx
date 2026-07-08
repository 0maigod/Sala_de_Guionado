"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Plus, Users, Archive, FileText, ChevronRight } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import StoryPlan from '@/components/layout/StoryPlan';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';

export default function CharactersListPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = (params?.id || params?.projectId) as string;
  
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrafts();
  }, [projectId]);

  const fetchDrafts = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/character-drafts`);
      if (res.ok) {
        const data = await res.json();
        setDrafts(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDraft = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/character-drafts`, { method: 'POST' });
      if (res.ok) {
        const { id } = await res.json();
        router.push(`/projects/${projectId}/characters/${id}`);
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
        <div className="p-8 text-[var(--text-secondary)]">Cargando personajes...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      leftPanel={<StoryPlan />}
      rightPanel={<WritersRoomChat projectId={projectId} hideGovernance={true} targetName="Personajes" defaultIntent="conversation" />} 
    >
    <div className="flex flex-col w-full h-full p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Users className="text-[var(--accent-purple)]" /> 
            Personajes
          </h1>
          <p className="text-[var(--text-secondary)]">Crea y explora borradores de personajes para tu historia.</p>
        </div>
        <button 
          onClick={handleCreateDraft}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-purple)] text-white rounded-lg hover:bg-[var(--accent-purple)]/90 transition-colors"
        >
          <Plus size={18} />
          Nuevo Personaje
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {drafts.length === 0 ? (
          <div className="col-span-2 p-12 border border-dashed border-[var(--border-primary)] rounded-xl flex flex-col items-center justify-center text-center">
            <Users size={48} className="text-[var(--text-disabled)] mb-4" />
            <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No hay personajes todavía</h3>
            <p className="text-[var(--text-secondary)] mb-6 max-w-md">Empieza a explorar a los protagonistas y antagonistas de tu historia. Los borradores te ayudarán a definir sus arcos antes de consolidarlos.</p>
            <button 
              onClick={handleCreateDraft}
              className="px-4 py-2 bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-primary)] rounded-lg hover:border-[var(--accent-purple)] transition-colors"
            >
              Crear tu primer personaje
            </button>
          </div>
        ) : (
          drafts.map((draft) => (
            <div 
              key={draft.id} 
              onClick={() => router.push(`/projects/${projectId}/characters/${draft.id}`)}
              className="group cursor-pointer p-5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl hover:border-[var(--accent-purple)] transition-all flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-purple)] transition-colors">
                  {draft.provisionalName}
                </h3>
                <ChevronRight size={20} className="text-[var(--text-disabled)] group-hover:text-[var(--accent-purple)]" />
              </div>
              
              <div className="mt-auto pt-4 border-t border-[var(--border-primary)] flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <FileText size={16} />
                  <span>Progreso: {draft.progress || 0} de {draft.totalQuestions || 4}</span>
                </div>
                <div className="px-2 py-1 bg-[var(--bg-tertiary)] rounded text-[var(--text-disabled)] text-xs uppercase tracking-wider">
                  {draft.status === 'ready_for_next_stage' ? 'Completado' : 'Borrador'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
    </AppLayout>
  );
}
