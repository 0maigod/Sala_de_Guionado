import { useState, useRef, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export type FieldStatus = 'open' | 'proposed_by_room' | 'answered_by_user' | 'agreed_for_exploration' | 'needs_review' | 'discarded';
export type FieldInteractionMode = 'manual' | 'propose' | 'collaborate' | 'skip' | 'leave_open' | 'apply_candidate';
export type FieldProvenance = 'user' | 'vonclo' | 'specialist' | 'combined' | 'migration' | 'unknown';

interface AutosaveInitialData {
  fieldId: string;
  serverVersionId: string | null;
  content: string;
  answerStatus: FieldStatus;
  interactionMode: FieldInteractionMode;
  provenance: FieldProvenance;
}

export function useNarrativeDirectionFieldAutosave(
  projectId: string,
  draftId: string,
  initialData: AutosaveInitialData,
  isEditable: boolean,
  onSaveComplete?: (versionId: string) => void
) {
  const [content, setContent] = useState(initialData.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const stateRef = useRef({
    content: initialData.content || '',
    answerStatus: initialData.answerStatus,
    interactionMode: initialData.interactionMode,
    provenance: initialData.provenance,
    lastSavedContent: initialData.content || '',
    baseFieldVersionId: initialData.serverVersionId,
  });

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update refs if initialData changes externally
  useEffect(() => {
    setContent(initialData.content || '');
    stateRef.current = {
      content: initialData.content || '',
      answerStatus: initialData.answerStatus,
      interactionMode: initialData.interactionMode,
      provenance: initialData.provenance,
      lastSavedContent: initialData.content || '',
      baseFieldVersionId: initialData.serverVersionId,
    };
  }, [initialData.serverVersionId, initialData.content, initialData.answerStatus, initialData.interactionMode, initialData.provenance]);

  const saveToDb = useCallback(async (
    forceContent?: string, 
    forceData?: { answerStatus?: FieldStatus, interactionMode?: FieldInteractionMode, provenance?: FieldProvenance }
  ) => {
    if (!isEditable) return;
    
    const contentToSave = forceContent !== undefined ? forceContent : stateRef.current.content;
    
    // Si no cambió nada y no forzamos metadatos, no guardamos
    if (contentToSave === stateRef.current.lastSavedContent && !forceData) return;
    
    setIsSaving(true);
    setError(null);
    const clientActionId = uuidv4();

    const payload = {
      content: contentToSave,
      answerStatus: forceData?.answerStatus ?? stateRef.current.answerStatus,
      interactionMode: forceData?.interactionMode ?? stateRef.current.interactionMode,
      provenance: forceData?.provenance ?? stateRef.current.provenance,
      baseFieldVersionId: stateRef.current.baseFieldVersionId,
      clientActionId
    };

    try {
      const res = await fetch(`/api/projects/${projectId}/narrative-directions/drafts/${draftId}/fields/${initialData.fieldId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 409) {
          throw new Error('Conflicto: Otra persona o agente editó este campo. Recarga la página.');
        }
        throw new Error('Error al guardar');
      }

      const result = await res.json();
      
      stateRef.current.baseFieldVersionId = result.data.id;
      stateRef.current.lastSavedContent = contentToSave;
      stateRef.current.answerStatus = result.data.answerStatus;
      stateRef.current.interactionMode = result.data.interactionMode;
      stateRef.current.provenance = result.data.provenance;
      
      if (onSaveComplete) onSaveComplete(result.data.id);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }, [projectId, draftId, initialData.fieldId, isEditable, onSaveComplete]);

  const onChangeContent = useCallback((newContent: string) => {
    setContent(newContent);
    stateRef.current.content = newContent;
    
    // Si el usuario edita, cambiamos estado a in_progress manual
    stateRef.current.answerStatus = 'answered_by_user';
    stateRef.current.interactionMode = 'manual';
    stateRef.current.provenance = 'user';

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveToDb();
    }, 1500);
  }, [saveToDb]);

  const updateStatus = useCallback((answerStatus: FieldStatus, interactionMode: FieldInteractionMode, provenance: FieldProvenance) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveToDb(stateRef.current.content, { answerStatus, interactionMode, provenance });
  }, [saveToDb]);

  return {
    content,
    isSaving,
    error,
    onChangeContent,
    updateStatus,
    currentStatus: stateRef.current.answerStatus,
    currentMode: stateRef.current.interactionMode
  };
}
