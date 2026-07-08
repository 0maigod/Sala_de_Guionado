"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Archive, User } from 'lucide-react';
import ExplorationQuestionnaire from '@/components/story-plan/ExplorationQuestionnaire';
import { CHARACTER_EXPLORATION_V1 } from '@/lib/questionnaires/character-exploration-v1';
import { useExplorationStore } from '@/store/explorationStore';
import AppLayout from '@/components/layout/AppLayout';
import StoryPlan from '@/components/layout/StoryPlan';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';

export default function CharacterDraftExplorationPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = (params?.id || params?.projectId) as string;
  const draftId = params?.draftId as string;
  
  const { setExplorationContext } = useExplorationStore();
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchState();
  }, [projectId, draftId]);

  const fetchState = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/character-drafts/${draftId}`);
      if (res.ok) {
        const data = await res.json();
        setState(data);
        // Setup exploration context
        setExplorationContext(draftId, { 
          chatThreadId: data.draft.chatThreadId,
          questionnaireVersion: data.draft.questionnaireVersion
        });
      } else {
        router.push(`/projects/${projectId}/characters`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout 
        leftPanel={<StoryPlan />}
        rightPanel={<div className="p-8 text-[var(--text-secondary)]">El Writers Room está esperando...</div>}
      >
        <div className="flex items-center justify-center h-full w-full">
          <Loader2 className="animate-spin text-[var(--accent-purple)]" size={32} />
        </div>
      </AppLayout>
    );
  }

  const adapter = {
    saveDraft: async (questionKey: string, content: string, status: string, interactionMode: string, structuredData?: any) => {
      const res = await fetch(`/api/projects/${projectId}/character-drafts/${draftId}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionKey,
          questionnaireVersion: state.draft.questionnaireVersion || 'v1',
          content,
          status,
          interactionMode,
          clientActionId: `save-${Date.now()}`,
          structuredData
        })
      });
      return res.ok;
    },
    sendModeCommand: async (questionKey: string, mode: string, questionnaireVersion: string) => {
      await fetch(`/api/projects/${projectId}/character-drafts/${draftId}/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'select_mode',
          questionKey,
          interactionMode: mode,
          questionnaireVersion: questionnaireVersion || 'v1'
        })
      });
    }
  };

  const handleNameChange = async (e: React.FocusEvent<HTMLInputElement>) => {
    const newName = e.target.value.trim();
    if (newName && newName !== state.draft.provisionalName) {
      const res = await fetch(`/api/projects/${projectId}/character-drafts/${draftId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provisionalName: newName })
      });
      if (res.ok) {
        setState({ ...state, draft: { ...state.draft, provisionalName: newName } });
      }
    }
  };

  return (
    <AppLayout 
      leftPanel={<StoryPlan />}
      rightPanel={<WritersRoomChat projectId={projectId} contextKey={draftId} hideGovernance={true} targetName={state.draft.provisionalName} defaultIntent="conversation" />} 
    >
      <div className="flex flex-col w-full h-full pb-20">
        <div className="mb-6 flex items-center gap-4">
        <button 
          onClick={() => router.push(`/projects/${projectId}/characters`)}
          className="p-2 bg-[var(--bg-secondary)] hover:bg-[var(--border-hover)] rounded-lg text-[var(--text-secondary)] transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <input 
            type="text" 
            defaultValue={state.draft.provisionalName}
            onBlur={handleNameChange}
            className="text-3xl font-bold text-white bg-transparent outline-none border-b border-transparent hover:border-[var(--border-primary)] focus:border-[var(--accent-purple)] transition-colors w-full"
            placeholder="Nombre del personaje"
          />
        </div>
      </div>

      <div className="w-full">
        <ExplorationQuestionnaire 
          answers={state.answers || {}} 
          questions={CHARACTER_EXPLORATION_V1}
          contextKey={draftId}
          adapter={adapter}
        />
      </div>
    </div>
    </AppLayout>
  );
}
