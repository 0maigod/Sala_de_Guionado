"use client";

import React, { useEffect, useState } from 'react';
import { InspirationSourceType, StoryExplorationState } from '../../domain/StoryPlanContracts';
import InspirationSourceSelector from './InspirationSourceSelector';
import InspirationSeedEditor from './InspirationSeedEditor';
import { Loader2, AlertTriangle, Play, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function StoryPlanShell({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [state, setState] = useState<StoryExplorationState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // UI state for the Semilla creation
  const [selectedSourceType, setSelectedSourceType] = useState<InspirationSourceType | null>(null);

  useEffect(() => {
    fetchState();
  }, [projectId]);

  const fetchState = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/story-plan/state`);
      if (!res.ok) throw new Error('Failed to fetch state');
      const data = await res.json();
      setState(data);
      if (data.inspiration) {
        setSelectedSourceType(data.inspiration.sourceType);
      }
    } catch (err: any) {
      console.error(err);
      setError('No se pudo cargar el estado del Story Plan.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartExploration = async (data: { originalText: string; sourceUrl?: string }) => {
    if (!selectedSourceType) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = {
        sourceType: selectedSourceType,
        originalText: data.originalText,
        sourceUrl: data.sourceUrl,
      };
      
      const res = await fetch(`/api/projects/${projectId}/story-plan/explore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error('Failed to start exploration');
      const newState = await res.json();
      setState(newState);
      // We do not reload the whole page, but we could if we want WritersRoomChat to react to the new threadId.
      // But we probably want to update the AppLayout or notify WritersRoomChat about the active thread.
      // We will handle that by passing the threadId as a query param or context if needed, but for now 
      // just updating state here.
      router.refresh(); // Tells Next.js to re-fetch Server Components if any
    } catch (err: any) {
      console.error(err);
      setError('Ocurrió un error al iniciar la exploración. Reinténtalo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="animate-spin text-[var(--accent-purple)]" size={32} />
      </div>
    );
  }

  const hasActiveSession = state?.session != null;
  const isExplorationPhase = hasActiveSession && state?.session?.status === 'active';

  return (
    <div className="flex flex-col w-full h-full pb-20">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Semilla</h1>
        <p className="text-[var(--text-secondary)]">El inicio de tu plan. Elige de dónde partimos.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 mb-6 bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/20 rounded-xl text-[var(--accent-red)] text-sm">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {isExplorationPhase ? (
        <div className="flex flex-col items-center justify-center p-12 glass-panel border border-[var(--accent-cyan)]/30 rounded-2xl text-center bg-[var(--accent-cyan)]/5">
          <div className="w-16 h-16 rounded-full bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(var(--accent-cyan-rgb),0.3)]">
            <Sparkles size={32} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">¡Semilla Plantada!</h2>
          <p className="text-[var(--text-secondary)] max-w-md mb-6">
            La idea original ha sido registrada con éxito en el sistema.
          </p>
          <div className="flex items-center gap-2 text-[var(--accent-cyan)] font-medium p-3 px-6 rounded-full bg-[var(--accent-cyan)]/10 border border-[var(--accent-cyan)]/20">
            <Play size={18} />
            <span>Escribe un mensaje a VONCLO en el chat de la derecha para comenzar a desarrollar la historia.</span>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">¿Cuál es el origen de tu historia?</h2>
            <InspirationSourceSelector 
              selected={selectedSourceType} 
              onSelect={setSelectedSourceType}
              disabled={isSubmitting || hasActiveSession}
            />
          </div>

          {selectedSourceType && (
            <InspirationSeedEditor 
              sourceType={selectedSourceType}
              initialText={state?.inspiration?.originalText || ''}
              initialUrl={state?.inspiration?.sourceUrl || ''}
              isSubmitting={isSubmitting}
              onSubmit={handleStartExploration}
              disabled={hasActiveSession}
            />
          )}
        </>
      )}
    </div>
  );
}
