import { useState, useEffect, useRef, useCallback } from 'react';
export type FieldSaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'conflicted' | 'error' | 'read_only';

interface FieldData {
  fieldId: string;
  sectionKey: string;
  perspective: string;
  content: string;
  answerStatus: string;
  interactionMode: string;
  provenance: string;
  serverVersionId: string | null;
}

export function useRelationshipFieldAutosave({
  projectId,
  draftId,
  initialData,
  isEditable,
  onSaveSuccess
}: {
  projectId: string;
  draftId: string;
  initialData: FieldData;
  isEditable: boolean;
  onSaveSuccess?: (result: any) => void;
}) {
  const [localContent, setLocalContent] = useState(initialData.content || '');
  const [saveState, setSaveState] = useState<FieldSaveState>(isEditable ? 'idle' : 'read_only');
  const [conflictData, setConflictData] = useState<{ latestServerContent: string, latestServerVersionId: string } | null>(null);
  
  const stateRef = useRef({
    localContent: initialData.content || '',
    serverContent: initialData.content || '',
    serverVersionId: initialData.serverVersionId,
    answerStatus: initialData.answerStatus,
    interactionMode: initialData.interactionMode,
    provenance: initialData.provenance,
    isDirty: false,
    saveInProgress: false,
    clientActionId: crypto.randomUUID(),
    lastSavedContent: initialData.content || '',
  });

  // Keep ref in sync
  useEffect(() => {
    stateRef.current.localContent = localContent;
  }, [localContent]);

  useEffect(() => {
    if (!isEditable && saveState !== 'read_only') {
      setSaveState('read_only');
    }
  }, [isEditable, saveState]);

  // Sync with incoming server data changes (e.g. after a candidate is applied)
  useEffect(() => {
    if (initialData.serverVersionId !== stateRef.current.serverVersionId) {
      setLocalContent(initialData.content || '');
      setSaveState(isEditable ? 'idle' : 'read_only');
      setConflictData(null);
      stateRef.current = {
        ...stateRef.current,
        localContent: initialData.content || '',
        serverContent: initialData.content || '',
        serverVersionId: initialData.serverVersionId,
        answerStatus: initialData.answerStatus,
        interactionMode: initialData.interactionMode,
        provenance: initialData.provenance,
        isDirty: false,
        saveInProgress: false,
        lastSavedContent: initialData.content || ''
      };
    }
  }, [initialData.serverVersionId, initialData.content, initialData.answerStatus, initialData.interactionMode, initialData.provenance, isEditable]);

  const save = useCallback(async (actionType: 'autosave' | 'agree' | 'leave-open' | 'apply-candidate', forceData?: any) => {
    if (stateRef.current.saveInProgress || saveState === 'conflicted' || saveState === 'read_only') return;
    
    // If autosave and no changes, do nothing
    if (actionType === 'autosave' && !stateRef.current.isDirty) return;

    stateRef.current.saveInProgress = true;
    setSaveState('saving');

    const contentToSave = forceData?.content ?? stateRef.current.localContent;
    const currentActionId = stateRef.current.clientActionId;

    let endpoint = `/api/projects/${projectId}/relationship-drafts/${draftId}/fields`;
    let method = 'POST';
    let bodyData: any = {
      sectionKey: initialData.sectionKey,
      perspective: initialData.perspective,
      clientActionId: currentActionId,
      data: {
        content: contentToSave,
        answerStatus: forceData?.answerStatus ?? stateRef.current.answerStatus,
        interactionMode: forceData?.interactionMode ?? stateRef.current.interactionMode,
        provenance: forceData?.provenance ?? stateRef.current.provenance,
        baseFieldVersionId: stateRef.current.serverVersionId,
      }
    };

    if (actionType !== 'autosave') {
      endpoint = `/api/projects/${projectId}/relationship-drafts/${draftId}/fields/${initialData.sectionKey}/${initialData.perspective}/${actionType}`;
      if (actionType === 'apply-candidate') {
         bodyData = {
            clientActionId: currentActionId,
            candidate: forceData.candidate,
            baseFieldVersionId: stateRef.current.serverVersionId
         };
      } else {
         bodyData = {
            clientActionId: currentActionId,
            data: {
              content: contentToSave,
              baseFieldVersionId: stateRef.current.serverVersionId,
              provenance: stateRef.current.provenance
            }
         };
      }
    }

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });

      if (res.status === 409) {
         // Conflict!
         const data = await res.json();
         setSaveState('conflicted');
         setConflictData({
           latestServerContent: data.latestServerContent || '...',
           latestServerVersionId: data.latestServerVersionId || null
         });
         stateRef.current.saveInProgress = false;
         return;
      }

      if (!res.ok) {
        throw new Error('Save failed');
      }

      const result = await res.json();

      // Ensure out-of-order responses don't override newer local changes
      if (currentActionId === stateRef.current.clientActionId) {
        stateRef.current.serverVersionId = result.version.id;
        stateRef.current.serverContent = result.version.content;
        stateRef.current.answerStatus = result.version.answerStatus;
        stateRef.current.interactionMode = result.version.interactionMode;
        stateRef.current.provenance = result.version.provenance;
        stateRef.current.lastSavedContent = result.version.content;

        // If user typed while saving, it is still dirty
        if (stateRef.current.localContent !== stateRef.current.lastSavedContent) {
          stateRef.current.isDirty = true;
          stateRef.current.clientActionId = crypto.randomUUID();
          setSaveState('dirty');
        } else {
          stateRef.current.isDirty = false;
          setSaveState('saved');
        }

        if (onSaveSuccess) {
           onSaveSuccess(result);
        }
      }
    } catch (err) {
      console.error(err);
      setSaveState('error');
    } finally {
      stateRef.current.saveInProgress = false;
    }
  }, [projectId, draftId, initialData.sectionKey, initialData.perspective, saveState, onSaveSuccess]);

  // Debounce effect
  useEffect(() => {
    if (saveState !== 'dirty' && saveState !== 'error') return;
    
    const handler = setTimeout(() => {
      save('autosave');
    }, 2000);

    return () => clearTimeout(handler);
  }, [localContent, saveState, save]);

  const handleChange = (newContent: string) => {
    if (!isEditable) return;
    setLocalContent(newContent);
    stateRef.current.isDirty = true;
    
    // Changing an agreed field demotes it to answered_by_user or combined if it was a candidate
    if (stateRef.current.answerStatus === 'agreed_for_exploration') {
      stateRef.current.answerStatus = 'answered_by_user';
    }
    if (stateRef.current.provenance === 'vonclo' || stateRef.current.provenance === 'specialist') {
      stateRef.current.provenance = 'combined';
    }

    // New content means new intention, so new action ID
    stateRef.current.clientActionId = crypto.randomUUID();
    setSaveState('dirty');
  };

  const handleBlur = () => {
    if (stateRef.current.isDirty && !stateRef.current.saveInProgress) {
      save('autosave');
    }
  };

  const flush = async () => {
    if (stateRef.current.isDirty && !stateRef.current.saveInProgress) {
      await save('autosave');
    }
  };

  const resolveConflict = async (resolution: 'use_server' | 'keep_mine', latestServerVersionId?: string) => {
    if (resolution === 'use_server' && conflictData) {
      setLocalContent(conflictData.latestServerContent);
      stateRef.current.localContent = conflictData.latestServerContent;
      stateRef.current.serverContent = conflictData.latestServerContent;
      stateRef.current.serverVersionId = conflictData.latestServerVersionId;
      stateRef.current.isDirty = false;
      stateRef.current.clientActionId = crypto.randomUUID();
      setConflictData(null);
      setSaveState('saved');
    } else if (resolution === 'keep_mine' && latestServerVersionId) {
      // Create new intention over the new base
      stateRef.current.serverVersionId = latestServerVersionId;
      stateRef.current.clientActionId = crypto.randomUUID();
      setConflictData(null);
      setSaveState('dirty');
      await save('autosave');
    }
  };

  return {
    localContent,
    saveState,
    conflictData,
    handleChange,
    handleBlur,
    flush,
    resolveConflict,
    saveAction: save,
    currentAnswerStatus: stateRef.current.answerStatus,
    currentProvenance: stateRef.current.provenance
  };
}
