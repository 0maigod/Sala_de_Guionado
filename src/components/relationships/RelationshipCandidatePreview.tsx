"use client";

import React, { useEffect, useState, useRef } from 'react';
import { X, Check, AlertTriangle, Loader2 } from 'lucide-react';
import { RELATIONSHIP_EXPLORATION_V1 } from '@/lib/questionnaires/relationship-exploration-v1';

interface Props {
  projectId: string;
  draftId: string;
  mode: 'missing_fields' | 'complete_relationship' | 'coherence_review';
  currentFields: any[];
  charAName: string;
  charBName: string;
  onClose: () => void;
  onApplied: () => void;
}

export function RelationshipCandidatePreview({
  projectId,
  draftId,
  mode,
  currentFields,
  charAName,
  charBName,
  onClose,
  onApplied
}: Props) {
  const [status, setStatus] = useState<string>('Iniciando...');
  const [artifact, setArtifact] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Track selection: "sectionKey:perspective" -> boolean
  const [selection, setSelection] = useState<Record<string, boolean>>({});
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const clientActionIdRef = useRef<string>(crypto.randomUUID());

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    async function runStream() {
      try {
        const endpoint = mode === 'coherence_review' 
           ? `/api/projects/${projectId}/relationship-drafts/${draftId}/coherence-reviews`
           : `/api/projects/${projectId}/relationship-drafts/${draftId}/completion-candidates`;
           
        const body = mode === 'coherence_review' 
           ? { executionMode: 'quick', clientActionId: clientActionIdRef.current }
           : { generationMode: mode, executionMode: 'quick', clientActionId: clientActionIdRef.current, includeExplicitlyOpen: true };

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal
        });

        if (!res.ok) {
           throw new Error(`Failed to start generation: ${res.statusText}`);
        }

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (!line.trim()) continue;
              const event = JSON.parse(line);
              
              if (event.type === 'generation_started') setStatus('Iniciando generación...');
              else if (event.type === 'context_prepared') setStatus('Contexto analizado...');
              else if (event.type === 'showrunner_started') setStatus('Consultando a VONCLO...');
              else if (event.type === 'generation_failed') {
                 setError(event.payload.error);
              }
              else if (event.type === 'artifact_ready') {
                 setStatus('Artefacto listo. Cargando...');
                 await loadArtifact(event.payload.artifactId);
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          console.log('Stream aborted');
        } else if (isMounted) {
          setError(err.message);
        }
      }
    }

    runStream();

    return () => {
      isMounted = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [projectId, draftId, mode]);

  const loadArtifact = async (artifactId: string) => {
     try {
       // Fetch from GET endpoint
       const endpoint = mode === 'coherence_review' 
           ? `/api/projects/${projectId}/relationship-drafts/${draftId}/coherence-reviews`
           : `/api/projects/${projectId}/relationship-drafts/${draftId}/completion-candidates`;
           
       const res = await fetch(endpoint);
       if (!res.ok) throw new Error("Failed to load artifact");
       const list = await res.json();
       const art = list.find((a: any) => a.id === artifactId);
       if (art) {
         setArtifact(art);
         
         // Initialize selection if completion candidate
         if (art.artifactType === 'relationship_completion_candidate') {
            const initialSelection: Record<string, boolean> = {};
            art.payload.fields.forEach((f: any) => {
               if (f.outcome === 'proposed') {
                  const currentF = currentFields.find(cf => cf.sectionKey === f.sectionKey && cf.perspective === f.perspective);
                  const isStale = currentF ? (currentF.id !== f.baseFieldVersionId && currentF.serverVersionId !== f.baseFieldVersionId) : (f.baseFieldVersionId !== null);
                  const isEmpty = !currentF || !currentF.content;
                  
                  if (!isStale) {
                     // preselect empty fields
                     if (mode === 'missing_fields' && isEmpty) initialSelection[`${f.sectionKey}:${f.perspective}`] = true;
                     else if (mode === 'complete_relationship') initialSelection[`${f.sectionKey}:${f.perspective}`] = false; // default false for existing
                  }
               }
            });
            setSelection(initialSelection);
         }
       }
     } catch (err: any) {
       setError(err.message);
     }
  };

  const handleApply = async () => {
     if (!artifact) return;
     setStatus('Aplicando...');
     
     const selectedFields = artifact.payload.fields
        .filter((f: any) => selection[`${f.sectionKey}:${f.perspective}`])
        .map((f: any) => ({
           sectionKey: f.sectionKey,
           perspective: f.perspective,
           baseFieldVersionId: f.baseFieldVersionId
        }));
        
     if (selectedFields.length === 0) {
        onClose();
        return;
     }

     try {
       const res = await fetch(`/api/projects/${projectId}/relationship-drafts/${draftId}/completion-candidates/${artifact.id}/apply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            selectedFields,
            clientActionId: crypto.randomUUID()
          })
       });
       
       if (!res.ok) {
          if (res.status === 409) {
             const data = await res.json();
             setError("Conflicto: Algunos campos han cambiado desde que se generó la propuesta.");
             // Ideally we highlight them, but for now just show error
          } else {
             throw new Error("Error aplicando");
          }
       } else {
          onApplied();
       }
     } catch(err: any) {
        setError(err.message);
     }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
       <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
             <h3 className="font-semibold text-lg flex items-center gap-2">
               {mode === 'coherence_review' ? 'Revisión de Coherencia' : 'Propuesta de la Sala'}
             </h3>
             <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md">
               <X className="w-5 h-5" />
             </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6">
             {error ? (
                <div className="p-4 bg-red-50 text-red-800 rounded-md border border-red-200 flex items-start gap-3">
                   <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                   <div>
                     <p className="font-semibold">Ocurrió un error</p>
                     <p className="text-sm">{error}</p>
                   </div>
                </div>
             ) : !artifact ? (
                <div className="flex flex-col items-center justify-center h-40 text-zinc-500">
                   <Loader2 className="w-8 h-8 animate-spin mb-4" />
                   <p>{status}</p>
                </div>
             ) : (
                <div className="space-y-8">
                   {mode === 'coherence_review' ? (
                      <div className="space-y-4">
                         {artifact.payload.findings.map((finding: any, i: number) => (
                            <div key={i} className="p-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
                               <div className="flex items-center gap-2 mb-2">
                                 <AlertTriangle className={`w-5 h-5 ${finding.severity === 'critical' ? 'text-red-500' : finding.severity === 'warning' ? 'text-amber-500' : 'text-blue-500'}`} />
                                 <span className="font-semibold capitalize">{finding.category.replace(/_/g, ' ')}</span>
                               </div>
                               <p className="font-medium mb-1">{finding.summary}</p>
                               <p className="text-sm text-zinc-600 dark:text-zinc-400">{finding.explanation}</p>
                            </div>
                         ))}
                         {artifact.payload.findings.length === 0 && (
                            <p className="text-zinc-500">No se encontraron problemas de coherencia significativos.</p>
                         )}
                      </div>
                   ) : (
                      <div className="space-y-8">
                         {RELATIONSHIP_EXPLORATION_V1.map(section => {
                            const renderField = (perspective: string, titleLabel: string) => {
                               const propF = artifact.payload.fields.find((f: any) => f.sectionKey === section.key && f.perspective === perspective);
                               if (!propF) return null;
                               
                               const currF = currentFields.find(f => f.sectionKey === section.key && f.perspective === perspective);
                               const isStale = currF ? (currF.id !== propF.baseFieldVersionId && currF.serverVersionId !== propF.baseFieldVersionId) : (propF.baseFieldVersionId !== null);
                               
                               const key = `${section.key}:${perspective}`;
                               const selected = !!selection[key];
                               
                               return (
                                 <div key={key} className={`p-4 rounded-md border ${selected ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-900/10' : 'border-zinc-200 dark:border-zinc-800'}`}>
                                    <div className="flex items-center gap-3 mb-3">
                                       <input 
                                         type="checkbox" 
                                         checked={selected}
                                         onChange={(e) => setSelection(s => ({ ...s, [key]: e.target.checked }))}
                                         disabled={propF.outcome === 'unresolved' || isStale}
                                         className="w-4 h-4 rounded border-zinc-300"
                                       />
                                       <span className="font-medium text-sm">{titleLabel}</span>
                                       {isStale && <span className="text-xs px-2 py-0.5 bg-red-100 text-red-800 rounded">Desactualizado</span>}
                                       {propF.outcome === 'unresolved' && <span className="text-xs px-2 py-0.5 bg-zinc-100 text-zinc-800 rounded">Sin información</span>}
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                       <div>
                                          <p className="text-xs font-semibold text-zinc-500 uppercase mb-1">Contenido Actual</p>
                                          <p className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">{currF?.content || <span className="text-zinc-400 italic">Vacío</span>}</p>
                                       </div>
                                       <div>
                                          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase mb-1">Propuesta</p>
                                          <p className="text-zinc-900 dark:text-zinc-100 whitespace-pre-wrap">{propF.content || <span className="text-zinc-400 italic">No hay propuesta</span>}</p>
                                       </div>
                                    </div>
                                 </div>
                               );
                            };

                            if (section.type === 'shared') {
                               return renderField('shared', section.label.toUpperCase());
                            } else {
                               return (
                                 <div key={section.key} className="space-y-4">
                                    {renderField('a_to_b', `${section.label.toUpperCase()} (${charAName} -> ${charBName})`)}
                                    {renderField('b_to_a', `${section.label.toUpperCase()} (${charBName} -> ${charAName})`)}
                                 </div>
                               )
                            }
                         })}
                      </div>
                   )}
                </div>
             )}
          </div>
          
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-3">
             <button onClick={onClose} className="px-4 py-2 font-medium text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                {mode === 'coherence_review' ? 'Cerrar' : 'Cancelar'}
             </button>
             {mode !== 'coherence_review' && artifact && !error && (
                <button 
                  onClick={handleApply}
                  disabled={Object.values(selection).filter(Boolean).length === 0}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Aplicar Seleccionados ({Object.values(selection).filter(Boolean).length})
                </button>
             )}
          </div>
       </div>
    </div>
  );
}
