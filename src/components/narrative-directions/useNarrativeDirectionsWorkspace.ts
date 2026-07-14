import { useState, useEffect, useCallback } from 'react';

export function useNarrativeDirectionsWorkspace(projectId: string) {
  const [exploration, setExploration] = useState<any>(null);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspace = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/narrative-directions/explorations/active`);
      if (!res.ok) throw new Error('Error al cargar la exploración activa');
      
      const { data } = await res.json();
      if (data) {
        setExploration(data.exploration);
        setDrafts(data.drafts);
      } else {
        setExploration(null);
        setDrafts([]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  const createExploration = async (questionnaireKey: string, questionnaireVersion: string) => {
    const res = await fetch(`/api/projects/${projectId}/narrative-directions/explorations/active`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionnaireKey, questionnaireVersion })
    });
    if (!res.ok) throw new Error('Error al crear exploración');
    await fetchWorkspace();
  };

  const createDraft = async (title: string, position: number) => {
    if (!exploration) return;
    const res = await fetch(`/api/projects/${projectId}/narrative-directions/explorations/${exploration.id}/drafts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, position })
    });
    if (!res.ok) throw new Error('Error al crear dirección');
    await fetchWorkspace();
  };

  const duplicateDraft = async (draftId: string, newTitle: string) => {
    const res = await fetch(`/api/projects/${projectId}/narrative-directions/drafts/${draftId}/duplicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newTitle })
    });
    if (!res.ok) throw new Error('Error al duplicar dirección');
    await fetchWorkspace();
  };

  return {
    exploration,
    drafts,
    isLoading,
    error,
    refresh: fetchWorkspace,
    createExploration,
    createDraft,
    duplicateDraft
  };
}
