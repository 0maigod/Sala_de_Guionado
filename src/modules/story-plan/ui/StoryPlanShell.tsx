"use client";

import React, { useEffect, useState } from 'react';
import { InspirationSourceType, StoryExplorationState } from '../domain/StoryPlanContracts';
import InspirationSourceSelector from './InspirationSourceSelector';
import InspirationSeedEditor from './InspirationSeedEditor';
import ExplorationQuestionnaire from '@/components/story-plan/ExplorationQuestionnaire';
import { Loader2, AlertTriangle, Play, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useExplorationStore } from '@/store/explorationStore';
import { STORY_PLAN_EXPLORATION_V1 } from '@/lib/questionnaires/story-plan-v1';
import { STORY_PLAN_EXPLORATION_V2, QUESTIONNAIRE_VERSION_V2 } from '@/lib/questionnaires/story-plan-v2';

export default function StoryPlanShell({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { setExplorationContext } = useExplorationStore();
  const [state, setState] = useState<StoryExplorationState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // UI state for the Semilla creation
  const [selectedSourceType, setSelectedSourceType] = useState<InspirationSourceType | null>(null);

  useEffect(() => {
    fetchState();
    
    const handleUpdate = (e: CustomEvent) => {
      if (e.detail?.projectId === projectId) {
        fetchState();
      }
    };
    
    window.addEventListener('story-plan-updated', handleUpdate as EventListener);
    return () => window.removeEventListener('story-plan-updated', handleUpdate as EventListener);
  }, [projectId]);

  const fetchState = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/story-plan/state`);
      if (!res.ok) throw new Error('Failed to fetch state');
      const data = await res.json();
      setState(data);
      if (data.session) {
        setExplorationContext(projectId, { 
          sessionId: data.session.id,
          chatThreadId: data.session.chatThreadId,
          questionnaireVersion: data.session.questionnaireVersion
        });
      }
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
      if (newState.session) {
        setExplorationContext(projectId, { 
          sessionId: newState.session.id,
          chatThreadId: newState.session.chatThreadId,
          questionnaireVersion: newState.session.questionnaireVersion
        });
      }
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
        <div className="w-full">
          <div className="flex items-center gap-2 p-4 mb-6 bg-[var(--accent-cyan)]/10 border border-[var(--accent-cyan)]/20 rounded-xl text-[var(--accent-cyan)] text-sm shadow-sm">
            <Sparkles size={18} />
            <span>Semilla confirmada. Puedes hablar con VONCLO en el panel derecho para explorar tu historia.</span>
          </div>
          <ExplorationQuestionnaire 
            answers={state?.answers || {}} 
            questions={state?.session?.questionnaireVersion === QUESTIONNAIRE_VERSION_V2 ? STORY_PLAN_EXPLORATION_V2 : STORY_PLAN_EXPLORATION_V1}
            contextKey={projectId}
            adapter={{
              saveDraft: async (questionKey, content, status, interactionMode, structuredData) => {
                if (!state?.session?.id) return false;
                const res = await fetch(`/api/projects/${projectId}/story-plan/explorations/${state.session.id}/answers`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    questionKey,
                    questionnaireVersion: state.session.questionnaireVersion || 'v1',
                    content,
                    status,
                    interactionMode,
                    clientActionId: `save-${Date.now()}`,
                    structuredData
                  })
                });
                return res.ok;
              },
              sendModeCommand: async (questionKey, mode, questionnaireVersion) => {
                const res = await fetch(`/api/projects/${projectId}/story-plan/exploration/command`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'select_mode',
                    questionKey,
                    interactionMode: mode,
                    questionnaireVersion: questionnaireVersion || 'v1'
                  })
                });
                if (res.ok) {
                  const data = await res.json();
                  if (data.sessionId) setExplorationContext(projectId, { sessionId: data.sessionId });
                }
              }
            }}
          />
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
