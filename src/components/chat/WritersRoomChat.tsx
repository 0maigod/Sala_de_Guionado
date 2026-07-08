"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useExplorationStore } from '@/store/explorationStore';
import { WritersRoomWorkflowViewModel } from './WritersRoomWorkflowViewModel';
import { WorkflowProgressEvent } from '@/modules/chat/contracts/events';
import { User, Crown, Send } from 'lucide-react';
import { WorkflowProgress } from './WorkflowProgress';
import { SpecialistPerspectiveCard } from './SpecialistPerspectiveCard';
import { PerspectiveTensionMap } from './PerspectiveTensionMap';
import { ShowrunnerDecisionPanel } from './ShowrunnerDecisionPanel';
import { NarrativeProposalPanel } from './NarrativeProposalPanel';
import { HumanReviewActions } from './HumanReviewActions';
import { DryRunResultPanel } from './DryRunResultPanel';
import { WorkflowFailurePanel } from './WorkflowFailurePanel';
import { AppliedRevisionPanel } from './AppliedRevisionPanel';
import { AgentCard } from './AgentCard';

export interface WritersRoomChatProps {
  projectId: string;
  contextKey?: string;
  initialThreadId?: string;
  targetName?: string;
  hideGovernance?: boolean;
  defaultIntent?: 'conversation' | 'request-change' | 'analyze-impact';
}



export function WritersRoomChat({ projectId, contextKey, initialThreadId, targetName = "Story Plan", hideGovernance = false, defaultIntent }: WritersRoomChatProps) {
  const [messages, setMessages] = useState<{ id: string; role: 'user' | 'assistant'; content: string; agentName?: string; fieldCandidate?: any }[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const currentProjectIdRef = useRef(projectId);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Keep track of current project id to drop tardy responses
  useEffect(() => {
    currentProjectIdRef.current = projectId;
  }, [projectId]);

  // Exploration context integration
  const { contexts } = useExplorationStore();
  const explorationContext = contexts[contextKey || projectId];
  const activeThreadId = initialThreadId || explorationContext?.chatThreadId;

  // Sync window.isProcessing for GlobalShell
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).isProcessing = isProcessing;
    }
  }, [isProcessing]);

  // Workflow State ViewModel
  const [workflowState, setWorkflowState] = useState<WritersRoomWorkflowViewModel>({
    progress: { stage: 'request_received', status: 'pending' },
    perspectives: [],
  });

  const [systemAgents, setSystemAgents] = useState<any[]>([]);
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
  
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const res = await fetch(`/api/settings/openclaw/agents`);
        if (res.ok) {
          const allAgents = await res.json();
          // Req 13: VONCLO no aparece como chip (siempre es el orquestador por defecto)
          setSystemAgents(allAgents.filter((a: any) => a.status === 'available' && a.id !== 'vonclo'));
        }
      } catch (e) {
        console.error("Failed to load assigned agents", e);
      }
    };
    const fetchState = async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}/chat/state`);
        if (res.ok) {
          const data = await res.json();
          if (data.state) {
            setWorkflowState(prev => ({
              ...prev,
              progress: {
                stage: data.state.status === 'proposed' ? 'proposal_ready' : 'request_received', // simplify for MVP
                status: 'completed',
                workflowRunId: data.state.changeRequestId,
                changeRequestId: data.state.changeRequestId,
                proposalId: data.state.proposal?.id
              },
              perspectives: data.state.perspectives || [],
              consolidation: data.state.consolidation,
              showrunnerDecision: data.state.showrunnerDecision,
              proposal: data.state.proposal
            }));
          }
        }
      } catch (e) {
        console.error("Failed to load state", e);
      }
    };
    fetchAgents();
    fetchState();
  }, [projectId]);

  const handleUseCandidate = (candidate: any, isAssistant: boolean) => {
    if (!explorationContext?.activeQuestionKey) return;
    
    window.dispatchEvent(new CustomEvent('use-field-candidate', { 
      detail: { 
        projectId, 
        characterDraftId: contextKey !== projectId ? contextKey : undefined,
        questionKey: explorationContext.activeQuestionKey,
        content: candidate.content,
        provenance: candidate.provenance || (isAssistant ? 'vonclo' : 'human'),
        isPremature: candidate.isPremature,
        missingPrerequisites: candidate.missingPrerequisites
      } 
    }));
  };

  // Expose handleSend via a ref to be called from the event listener without dependency hell
  const handleSendRef = useRef<((content?: string) => Promise<void>) | null>(null);
  useEffect(() => {
    handleSendRef.current = handleSend;
  });

  useEffect(() => {
    const handleExternalSend = (e: CustomEvent) => {
      if (e.detail?.projectId === projectId && e.detail?.content) {
        if (handleSendRef.current) {
          handleSendRef.current(e.detail.content);
        }
      }
    };
    window.addEventListener('send-chat-message', handleExternalSend as EventListener);
    return () => window.removeEventListener('send-chat-message', handleExternalSend as EventListener);
  }, [projectId]);

  const handleSend = async (overrideInput?: string | React.MouseEvent | Event) => {
    const textToSend = typeof overrideInput === 'string' ? overrideInput : input;
    if (!textToSend.trim()) return;
    
    const clientMessageId = `msg-${Date.now()}`;
    const userMessage = { id: clientMessageId, role: 'user' as const, content: textToSend };
    const assistantMessage = { id: `ast-${clientMessageId}`, role: 'assistant' as const, content: '' };
    
    setMessages(prev => [...prev, userMessage, assistantMessage]);
    setInput('');
    setIsProcessing(true);

    // Reset workflow state for new request
    setWorkflowState({
      progress: { stage: 'request_received', status: 'running' },
      perspectives: [],
    });

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(`/api/projects/${projectId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: textToSend,
          clientMessageId,
          threadId: activeThreadId,
          agentIds: selectedAgentIds.length > 0 ? selectedAgentIds : undefined,
          idempotencyKey: `idk-${clientMessageId}`,
          explicitIntent: defaultIntent,
          explorationContext: { ...explorationContext, contextKey: contextKey || projectId } // Inyectar contexto de exploración
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.body) throw new Error('No readable stream');
      if (response.ok) {
        setSelectedAgentIds([]); // clear chips when the server accepts the turn
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      
      while (true) {
        // Drop tardy response if the project context changed
        if (currentProjectIdRef.current !== projectId) {
          console.warn('Dropping tardy response because project context changed.');
          break;
        }
        
        const { value, done: doneReading } = await reader.read();
        if (doneReading) break;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep the last incomplete line in the buffer
          
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const event = JSON.parse(line);
              
              if (event.type === 'agent.started') {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessage.id 
                    ? { ...msg, agentName: (event as any).profile }
                    : msg
                ));
              } else if (event.type === 'text.delta') {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessage.id 
                    ? { ...msg, content: msg.content + event.text }
                    : msg
                ));
              } else if (event.type === 'workflow.progress') {
                const wp = event as WorkflowProgressEvent;
                setWorkflowState(prev => {
                  const nextState = { ...prev };
                  
                  // Update progress
                  nextState.progress = {
                    stage: wp.stage,
                    status: wp.status,
                    workflowRunId: wp.workflowRunId || prev.progress.workflowRunId,
                    changeRequestId: wp.changeRequestId || prev.progress.changeRequestId,
                    proposalId: wp.proposalId || prev.progress.proposalId,
                  };

                  if (wp.stage === 'failed') {
                    nextState.error = (wp.payload as any)?.error || 'Unknown error';
                    nextState.technicalDetails = wp.technicalDetails;
                  }

                  // Accumulate payload data if it exists
                  if (wp.stage === 'specialist_completed' && wp.payload) {
                    nextState.perspectives = [...nextState.perspectives, wp.payload as any];
                  }

                  if (wp.stage === 'perspectives_consolidated' && wp.payload) {
                    nextState.consolidation = wp.payload as any;
                  }

                  if (wp.stage === 'showrunner_completed' && wp.payload) {
                    nextState.showrunnerDecision = {
                      editorialDecision: (wp.payload as any).editorialDecision,
                      dispositions: (wp.payload as any).dispositions
                    };
                    nextState.proposal = {
                      id: prev.progress.proposalId || 'temp', // Will be updated when proposal_ready
                      status: 'draft',
                      changes: (wp.payload as any).proposedChanges
                    };
                  }

                  if (wp.stage === 'proposal_ready' && nextState.proposal) {
                     nextState.proposal.id = wp.proposalId!;
                  }

                  return nextState;
                });
              } else if (event.type === 'artifact.created' && (event.artifactType === 'field_candidate' || event.artifactType === 'character_field_candidate')) {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessage.id 
                    ? { ...msg, fieldCandidate: event.payload }
                    : msg
                ));
              } else if (event.type === 'turn.failed') {
                setWorkflowState(prev => ({ ...prev, error: event.error, technicalDetails: event.technicalDetails, progress: { ...prev.progress, status: 'failed' } }));
              }
            } catch (e) {
              console.warn('Failed to parse NDJSON line', line);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setWorkflowState(prev => ({ ...prev, error: err.message, progress: { ...prev.progress, status: 'failed' } }));
      }
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  };

  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const handleAction = async (action: 'reject' | 'request_revision' | 'approve_dry_run' | 'dry_run' | 'approve_application' | 'apply', payload?: any) => {
    if (!workflowState.progress.proposalId || isProcessingAction) return;
    
    setIsProcessingAction(true);
    
    // Optimistic UI updates
    if (action === 'reject') {
       setWorkflowState(prev => prev.proposal ? { ...prev, proposal: { ...prev.proposal, status: 'rejected' } } : prev);
    } else if (action === 'approve_dry_run') {
       setWorkflowState(prev => prev.proposal ? { ...prev, proposal: { ...prev.proposal, status: 'approved_for_dry_run' } } : prev);
    } else if (action === 'approve_application') {
       setWorkflowState(prev => prev.proposal ? { ...prev, proposal: { ...prev.proposal, status: 'approved_for_application' } } : prev);
    } else if (action === 'apply') {
       setWorkflowState(prev => prev.proposal ? { ...prev, proposal: { ...prev.proposal, status: 'applied' } } : prev);
    }

    try {
      let endpoint = `/api/proposals/${workflowState.progress.proposalId}`;
      let body: any = { clientActionId: `act-${Date.now()}` };

      if (action === 'reject') {
        endpoint += '/reject';
        body.reason = payload?.reason || 'Rechazado manualmente';
      } else if (action === 'request_revision') {
        endpoint += '/request-new-version';
        body.feedback = payload?.feedback || 'Solicitud de nueva versión';
      } else if (action === 'approve_dry_run') {
        endpoint += '/approve-dry-run';
      } else if (action === 'dry_run') {
        endpoint += '/dry-run';
        setWorkflowState(prev => ({ ...prev, progress: { ...prev.progress, stage: 'dry_run_started', status: 'running' } }));
      } else if (action === 'approve_application') {
        endpoint += '/approve-application';
      } else if (action === 'apply') {
        endpoint += '/apply';
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) throw new Error(await res.text());
      const result = await res.json();

      if (action === 'request_revision') {
         setWorkflowState(prev => ({
           ...prev,
           progress: { ...prev.progress, proposalId: result.id, stage: 'proposal_ready' },
           proposal: prev.proposal ? { ...prev.proposal, id: result.id, status: result.status, changes: result.changes } : prev.proposal,
           dryRun: undefined,
           error: undefined,
           technicalDetails: undefined
         }));
      }

      if (action === 'dry_run') {
         setWorkflowState(prev => ({
           ...prev,
           progress: { ...prev.progress, stage: 'dry_run_completed', status: 'completed' },
           dryRun: result,
           proposal: prev.proposal ? { ...prev.proposal, status: result.success ? 'dry_run_passed' : 'dry_run_failed' } : prev.proposal
         }));
      }

    } catch (err: any) {
      console.error(err);
      alert(`Action failed: ${err.message}`);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const cancelRequest = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return (
    <div className="flex h-full w-full gap-4 text-[var(--text-primary)]">
      {/* Left Pane: Chat UI */}
      <div className={`flex flex-col ${hideGovernance ? 'w-full' : 'w-1/3'} border border-white/10 rounded-lg p-4 bg-[var(--bg-panel)] shadow-sm h-full`}>
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.length === 0 && targetName === 'Story Plan' && (
            <div className="p-4 rounded-xl border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan)]/10 mr-8 text-[var(--text-primary)] shadow-sm">
              <p className="font-semibold mb-2 flex items-center gap-2 text-[var(--accent-cyan)]"><Crown size={16} /> VONCLO</p>
              <p className="text-sm">¡Hola! He recibido tu semilla y estoy listo para ayudarte a desarrollarla.</p>
              <p className="text-sm mt-2 text-[var(--text-secondary)]">Cuéntame más sobre tu idea o pide a los especialistas que la analicen.</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded-xl border border-white/5 ${m.role === 'user' ? 'bg-[#3b82f6]/20 ml-8 text-[var(--text-primary)]' : 'bg-white/5 mr-8 text-[var(--text-primary)]'} flex flex-col`}>
              {m.role === 'assistant' && <p className="font-semibold mb-2 flex items-center gap-2 text-[var(--text-secondary)] text-xs uppercase tracking-wider"><Crown size={12} /> {m.agentName || 'VONCLO'}</p>}
              <p className="whitespace-pre-wrap text-sm">{m.content}</p>
              
              {explorationContext?.activeQuestionKey && m.fieldCandidate && m.fieldCandidate.questionKey === explorationContext.activeQuestionKey && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleUseCandidate(m.fieldCandidate, m.role === 'assistant')}
                    className="text-xs px-3 py-1.5 bg-[var(--accent-cyan)] text-black rounded-md font-medium transition-colors shadow-sm hover:bg-[var(--accent-cyan)]/90"
                  >
                    Usar en el campo
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex flex-col gap-2 pt-4 border-t border-[var(--glass-border)] mt-2">
          
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs px-2 py-1 rounded-md bg-[var(--accent-purple)]/20 text-[var(--accent-purple)] flex items-center gap-2 cursor-default font-medium border border-[var(--accent-purple)]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-purple)]"></span>
              Target: {targetName} {explorationContext?.activeQuestionLabel && ` > ${explorationContext.activeQuestionLabel}`}
            </span>
            
            <div className="h-4 w-px bg-white/10 mx-1"></div>
            
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 mr-1">AGENTS:</span>
            
            {systemAgents.length === 0 && <span className="text-xs text-white/40">Sin agentes activos</span>}

            {systemAgents.map(agent => {
              const agentId = agent.externalAgentId;
              const isSelected = selectedAgentIds.includes(agentId);
              const isShowrunner = agent.displayNameSnapshot?.toLowerCase() === 'vonclo';
              
              if (isShowrunner) {
                return (
                  <button
                    key={agentId}
                    onClick={() => {
                      setSelectedAgentIds(prev => 
                        prev.includes(agentId) ? [] : [agentId]
                      );
                    }}
                    className={`text-xs px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all font-medium border ${
                      isSelected 
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] shadow-[0_0_12px_rgba(45,212,191,0.3)]' 
                        : 'border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan)]/5 text-[var(--accent-cyan)]/70 hover:bg-[var(--accent-cyan)]/10 hover:text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)]/50'
                    }`}
                  >
                    <Crown size={14} className={isSelected ? 'text-yellow-400' : 'text-yellow-400/50'} />
                    {agent.displayNameSnapshot}
                  </button>
                );
              }

              return (
                <button
                  key={agentId}
                  onClick={() => {
                    setSelectedAgentIds(prev => 
                      prev.includes(agentId) ? [] : [agentId]
                    );
                  }}
                  className={`text-xs px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
                    isSelected 
                      ? 'bg-white/10 text-white font-medium border border-white/20' 
                      : 'bg-white/5 text-[var(--text-muted)] border border-transparent hover:bg-white/10'
                  }`}
                >
                  <User size={14} className={isSelected ? 'text-white' : 'opacity-50'} />
                  {agent.displayNameSnapshot}
                </button>
              );
            })}
          </div>

          {isProcessing && (
            <div className="flex justify-end">
              <button onClick={cancelRequest} className="text-xs text-red-400 hover:text-red-300">Cancel processing</button>
            </div>
          )}
          
          <div className="relative">
            <textarea 
              className="w-full bg-[#1A1B23] border border-white/5 rounded-xl p-4 pr-14 text-sm focus:outline-none focus:border-white/20 resize-none text-[var(--text-primary)]"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isProcessing}
              placeholder="Type @ to specify an agent, or just ask for a change..."
            />
            <button 
              className="absolute bottom-3 right-3 p-2 bg-[#A855F7] rounded-lg hover:bg-[#9333EA] text-white transition-colors disabled:opacity-50"
              onClick={() => handleSend()}
              disabled={isProcessing || !input.trim()}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Right Pane: Narrative Decision UI */}
      {!hideGovernance && (
      <div className="flex flex-col w-2/3 border border-white/10 rounded-lg p-4 bg-[var(--bg-panel)] shadow-sm h-full overflow-y-auto">
         <div className="flex justify-between items-start mb-4">
           <h2 className="text-xl font-bold text-[var(--accent-cyan)]">Gobernanza Narrativa (VONCLO)</h2>
         </div>
         
         <div className="text-sm mb-4 text-[var(--text-muted)]">
            Current Stage: <span className="text-[var(--text-primary)]">{workflowState.progress.stage}</span> ({workflowState.progress.status})
         </div>

         <div className="space-y-6">
            <WorkflowProgress state={workflowState.progress} />
            
            {workflowState.perspectives.length > 0 && (
              <div className="grid grid-cols-2 gap-4">
                 {workflowState.perspectives.map((p, i) => <SpecialistPerspectiveCard key={i} perspective={p} />)}
              </div>
            )}

            {workflowState.consolidation && <PerspectiveTensionMap consolidation={workflowState.consolidation} />}
            
            {workflowState.showrunnerDecision && <ShowrunnerDecisionPanel decision={workflowState.showrunnerDecision} />}
            
            {workflowState.proposal && <NarrativeProposalPanel proposal={workflowState.proposal} />}
            
            {workflowState.proposal && <HumanReviewActions proposalStatus={workflowState.proposal.status} onAction={handleAction} disabled={isProcessingAction} />}

            {workflowState.dryRun && <DryRunResultPanel dryRun={workflowState.dryRun} />}
            
            <AppliedRevisionPanel proposal={workflowState.proposal} />

            {workflowState.error && <WorkflowFailurePanel error={workflowState.error} technicalDetails={workflowState.technicalDetails} />}
         </div>
      </div>
      )}
    </div>
  );
}
