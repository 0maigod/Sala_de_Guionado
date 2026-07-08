"use client";

import React, { useEffect, useCallback, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { STORY_PLAN_EXPLORATION_V1, ExplorationQuestion } from '@/lib/questionnaires/story-plan-v1';
import { STORY_PLAN_EXPLORATION_V2, QUESTIONNAIRE_VERSION_V2, realityRegisterLabels, RealityRegister } from '@/lib/questionnaires/story-plan-v2';
import { useExplorationStore } from '@/store/explorationStore';
import { CheckCircle2, Circle, MessageSquarePlus, Edit3, Users, SkipForward, Loader2 } from 'lucide-react';

import { ExplorationAdapter } from '@/lib/questionnaires/adapter';

export interface ExplorationQuestionnaireProps {
  answers?: Record<string, any>;
  questions: any[];
  contextKey: string;
  adapter: ExplorationAdapter;
}

export default function ExplorationQuestionnaire({ answers = {}, questions, contextKey, adapter }: ExplorationQuestionnaireProps) {
  const params = useParams();
  const projectId = (params?.id || params?.projectId) as string;
  
  const { contexts, setExplorationContext } = useExplorationStore();
  const projectContext = contexts[contextKey] || { activeQuestionKey: null, interactionMode: null };
  const { activeQuestionKey, interactionMode, questionnaireVersion } = projectContext;
  
  const currentQuestionnaire = questions;

  const [localAnswers, setLocalAnswers] = useState<Record<string, { content: string, status: string, baseVersionId?: string, structuredData?: any }>>({});
  const [saveStatus, setSaveStatus] = useState<Record<string, 'idle' | 'saving' | 'saved' | 'error' | 'pending'>>({});
  
  // Initialize or merge local answers from props
  useEffect(() => {
    setLocalAnswers(prev => {
      let hasChanges = false;
      const merged = { ...prev };
      
      for (const key in answers) {
        const serverAns = answers[key];
        const localAns = prev[key];
        
        // Don't overwrite if local is actively being edited/saved
        if (!localAns || (saveStatus[key] !== 'pending' && saveStatus[key] !== 'saving')) {
           // Only update if different to avoid unnecessary state updates
           const structuredDataChanged = JSON.stringify(localAns?.structuredData) !== JSON.stringify(serverAns?.structuredData);
           if (localAns?.content !== serverAns?.content || localAns?.status !== serverAns?.status || structuredDataChanged) {
             merged[key] = {
               content: serverAns?.content || '',
               status: serverAns?.status || 'open',
               baseVersionId: serverAns?.id,
               structuredData: serverAns?.structuredData
             };
             hasChanges = true;
           }
        }
      }
      
      return hasChanges ? merged : prev;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  const saveDraft = async (questionKey: string, content: string, newStatus: string = 'answered_by_user', structuredData?: any) => {
    setSaveStatus(prev => ({ ...prev, [questionKey]: 'saving' }));
    try {
      const ok = await adapter.saveDraft(questionKey, content, newStatus, projectContext.interactionMode || 'manual', structuredData);
      if (ok) {
        setSaveStatus(prev => ({ ...prev, [questionKey]: 'saved' }));
        setTimeout(() => setSaveStatus(prev => ({ ...prev, [questionKey]: 'idle' })), 2000);
      } else {
        setSaveStatus(prev => ({ ...prev, [questionKey]: 'error' }));
      }
    } catch (e) {
      console.error('Failed to save draft', e);
      setSaveStatus(prev => ({ ...prev, [questionKey]: 'error' }));
    }
  };

  const handleTextChange = (questionKey: string, content: string) => {
    setLocalAnswers(prev => ({ ...prev, [questionKey]: { ...prev[questionKey], content, status: 'answered_by_user' } }));
    setSaveStatus(prev => ({ ...prev, [questionKey]: 'pending' }));
  };

  const handleStructuredDataChange = (questionKey: string, newStructuredData: any) => {
    setLocalAnswers(prev => ({ 
      ...prev, 
      [questionKey]: { 
        ...prev[questionKey], 
        structuredData: { ...(prev[questionKey]?.structuredData || {}), ...newStructuredData },
        status: 'answered_by_user'
      } 
    }));
    setSaveStatus(prev => ({ ...prev, [questionKey]: 'pending' }));
  };

  // Debounced auto-save
  useEffect(() => {
    const timeouts: Record<string, NodeJS.Timeout> = {};
    for (const key in localAnswers) {
      if (saveStatus[key] === 'pending') {
        timeouts[key] = setTimeout(() => {
          saveDraft(key, localAnswers[key].content, localAnswers[key].status === 'agreed_for_exploration' ? 'agreed_for_exploration' : 'answered_by_user', localAnswers[key].structuredData);
        }, 1500);
      }
    }
    return () => {
      for (const key in timeouts) clearTimeout(timeouts[key]);
    };
  }, [localAnswers, saveStatus]);

  const handleAgreeAnswer = async (questionKey: string) => {
    const current = localAnswers[questionKey];
    if (!current?.content) return;
    await saveDraft(questionKey, current.content, 'agreed_for_exploration', current.structuredData);
    setLocalAnswers(prev => ({ ...prev, [questionKey]: { ...current, status: 'agreed_for_exploration' } }));
    window.dispatchEvent(new CustomEvent('story-plan-updated', { detail: { projectId } }));
    
    // Auto advance to the next item
    const currentIndex = currentQuestionnaire.findIndex(q => q.key === questionKey);
    if (currentIndex >= 0 && currentIndex < currentQuestionnaire.length - 1) {
       const nextQuestion = currentQuestionnaire[currentIndex + 1];
       setExplorationContext(contextKey, { activeQuestionKey: nextQuestion.key, activeQuestionLabel: nextQuestion.label });
    }
  };

  const handleSelectMode = async (question: any, mode: 'manual' | 'propose' | 'collaborate' | 'skip') => {
    setExplorationContext(contextKey, { activeQuestionKey: question.key, activeQuestionLabel: question.label, interactionMode: mode });
    
    if (mode === 'skip') {
      const current = localAnswers[question.key];
      if (current?.content) {
        await saveDraft(question.key, current.content, 'open');
        setLocalAnswers(prev => ({ ...prev, [question.key]: { ...current, status: 'open' } }));
      }
    }

    try {
      await adapter.sendModeCommand(question.key, mode, questionnaireVersion || 'v1');
      if (mode === 'propose') {
        const prompt = `Por favor propón una idea para la sección "${question.label}". No me hagas preguntas ahora, simplemente dame una propuesta concreta para que yo pueda evaluarla.`;
        window.dispatchEvent(new CustomEvent('send-chat-message', {
          detail: { projectId, content: prompt }
        }));
      }
    } catch (e) {
      console.error('Failed to send structured command', e);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!activeQuestionKey) return;
    
    const activeElement = document.activeElement;
    const isInputFocused = activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA' || activeElement?.getAttribute('contenteditable') === 'true';
    if (isInputFocused) return;

    const question = currentQuestionnaire.find(q => q.key === activeQuestionKey);
    if (!question) return;

    switch (e.key) {
      case '1': handleSelectMode(question, 'manual'); break;
      case '2': handleSelectMode(question, 'propose'); break;
      case '3': handleSelectMode(question, 'collaborate'); break;
      case '4': handleSelectMode(question, 'skip'); break;
    }
  }, [activeQuestionKey, handleSelectMode]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    const handleUseCandidate = (e: any) => {
      const { projectId: evtProjectId, characterDraftId: evtCharacterDraftId, questionKey, content, provenance, isPremature, missingPrerequisites } = e.detail;
      if (evtProjectId !== projectId) return;
      if (evtCharacterDraftId && evtCharacterDraftId !== contextKey) return;
      if (!evtCharacterDraftId && contextKey !== projectId) return;
      
      const currentContent = localAnswers[questionKey]?.content || '';
      
      const applyCandidate = () => {
        const newStatus = (provenance === 'vonclo' || isPremature) ? 'needs_review' : 'answered_by_user';
        setLocalAnswers(prev => ({ 
          ...prev, 
          [questionKey]: { 
            ...prev[questionKey], 
            content, 
            status: newStatus,
            structuredData: { 
              ...(prev[questionKey]?.structuredData || {}), 
              provenance,
              isPremature,
              missingPrerequisites
            }
          } 
        }));
        setSaveStatus(prev => ({ ...prev, [questionKey]: 'pending' }));
      };

      if (currentContent.trim().length > 0) {
         if (confirm(`El campo ya tiene contenido. ¿Deseas reemplazarlo por completo con la propuesta?\n\n(Pulsa Cancelar para conservar tu versión actual)`)) {
           applyCandidate();
         }
      } else {
         applyCandidate();
      }
    };
    
    window.addEventListener('use-field-candidate', handleUseCandidate);
    return () => window.removeEventListener('use-field-candidate', handleUseCandidate);
  }, [projectId, contextKey, localAnswers]);

  return (
    <div className="flex flex-col gap-4 p-6 overflow-y-auto w-full h-full pb-32">
      <div className="mb-6">
        <h2 className="text-2xl font-bold font-heading mb-2">Exploración de Proyecto</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Define los pilares de tu historia en el Workspace Central. La Sala de Guionistas es tu asistente contextual.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {currentQuestionnaire.map((q) => {
          const isActive = activeQuestionKey === q.key;
          const currentAnswerData = localAnswers[q.key] || { content: '', status: 'open' };
          const isCompleted = currentAnswerData.status === 'agreed_for_exploration'; 
          const isPending = saveStatus[q.key] === 'pending';
          const isSaving = saveStatus[q.key] === 'saving';
          const isSaved = saveStatus[q.key] === 'saved';

          return (
            <div 
              key={q.key} 
              className={`border rounded-xl p-4 transition-all cursor-pointer ${
                isActive 
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/5 shadow-sm' 
                  : 'border-[var(--border-primary)] bg-[var(--bg-secondary)] hover:border-[var(--border-hover)]'
              }`}
              onClick={() => setExplorationContext(contextKey, { activeQuestionKey: q.key, activeQuestionLabel: q.label })}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle2 className="text-green-500" size={20} />
                  ) : (
                    <Circle className={isActive ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-tertiary)]'} size={20} />
                  )}
                  <div>
                    <h3 className={`font-semibold flex items-center gap-2 ${isActive ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-primary)]'}`}>
                      {q.order}. {q.label}
                      {isPending && <span className="text-[10px] text-yellow-500 border border-yellow-500/30 bg-yellow-500/10 px-1.5 py-0.5 rounded">Cambios pendientes</span>}
                      {isSaving && <span className="text-[10px] text-blue-400 border border-blue-400/30 bg-blue-400/10 px-1.5 py-0.5 rounded flex items-center gap-1"><Loader2 size={10} className="animate-spin" /> Guardando...</span>}
                      {isSaved && <span className="text-[10px] text-green-400 border border-green-400/30 bg-green-400/10 px-1.5 py-0.5 rounded">Guardado</span>}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{q.description}</p>
                    {currentAnswerData.status === 'needs_review' && (
                      <div className="mt-2 text-xs bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 p-2 rounded">
                        <strong>Propuesta Prematura:</strong> Esta propuesta fue generada antes de definir todos los campos previos. Faltaban: {currentAnswerData.structuredData?.missingPrerequisites?.join(', ') || 'algunos prerrequisitos'}. Revísala bien.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {isActive && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 pt-4 border-t border-[var(--border-primary)]/50">
                  <ModeButton number="1" icon={<Edit3 size={14} />} label="Escribo yo" isActive={interactionMode === 'manual'} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleSelectMode(q, 'manual'); }} />
                  <ModeButton number="2" icon={<MessageSquarePlus size={14} />} label="Que proponga" isActive={interactionMode === 'propose'} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleSelectMode(q, 'propose'); }} />
                  <ModeButton number="3" icon={<Users size={14} />} label="Pensarlo juntos" isActive={interactionMode === 'collaborate'} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleSelectMode(q, 'collaborate'); }} />
                  <ModeButton number="4" icon={<SkipForward size={14} />} label="Dejar abierta" isActive={interactionMode === 'skip'} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleSelectMode(q, 'skip'); }} />
                </div>
              )}

              {isActive && (
                <div className="mt-4 pt-4 border-t border-[var(--border-primary)]/50">
                   {questionnaireVersion === QUESTIONNAIRE_VERSION_V2 && q.key === 'universe' && (
                     <div className="mb-4">
                       <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Registro de Realidad</label>
                       <select
                         className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)] transition-colors"
                         value={currentAnswerData.structuredData?.realityRegister || 'undefined'}
                         onChange={(e) => handleStructuredDataChange(q.key, { realityRegister: e.target.value })}
                       >
                         {Object.entries(realityRegisterLabels).map(([val, label]) => (
                           <option key={val} value={val} className="bg-[var(--bg-secondary)]">{label}</option>
                         ))}
                       </select>
                     </div>
                   )}
                   <textarea
                     className="w-full h-32 bg-black/20 border border-white/10 rounded-lg p-3 text-sm text-[var(--text-primary)] placeholder-white/20 focus:outline-none focus:border-[var(--accent-cyan)] transition-colors resize-y"
                     placeholder={`Escribe la respuesta para ${q.label}...`}
                     value={currentAnswerData.content}
                     onChange={(e) => handleTextChange(q.key, e.target.value)}
                     onClick={(e) => e.stopPropagation()}
                   />
                   
                   {!isCompleted && currentAnswerData.content.trim().length > 0 && (
                     <div className="mt-3 flex justify-end gap-2">
                       <button
                         onClick={(e) => { e.stopPropagation(); handleAgreeAnswer(q.key); }}
                         className="text-xs px-4 py-2 bg-[var(--accent-cyan)] text-black rounded-lg font-medium hover:bg-[var(--accent-cyan)]/90 transition-colors shadow-sm"
                       >
                         Acordar para esta exploración
                       </button>
                     </div>
                   )}
                </div>
              )}

              {!isActive && currentAnswerData.content && (
                <div className="mt-4 pt-4 border-t border-[var(--border-primary)]/50">
                   {questionnaireVersion === QUESTIONNAIRE_VERSION_V2 && q.key === 'universe' && currentAnswerData.structuredData?.realityRegister && (
                     <p className="text-xs text-[var(--accent-cyan)] mb-2 font-medium">
                       Registro de Realidad: {realityRegisterLabels[currentAnswerData.structuredData.realityRegister as RealityRegister] || currentAnswerData.structuredData.realityRegister}
                     </p>
                   )}
                   <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">
                     {currentAnswerData.content}
                   </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ModeButton({ number, icon, label, isActive, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
        isActive 
          ? 'bg-[var(--accent-cyan)] text-white border-transparent' 
          : 'bg-[var(--bg-primary)] border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]'
      }`}
    >
      <span className={`flex items-center justify-center w-4 h-4 rounded text-[10px] ${isActive ? 'bg-black/20' : 'bg-[var(--bg-secondary)] border border-[var(--border-primary)]'}`}>
        {number}
      </span>
      {icon}
      <span>{label}</span>
    </button>
  );
}
