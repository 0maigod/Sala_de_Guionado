"use client";

import React, { useState, useRef, useEffect } from 'react';
import { WritersRoomWorkflowViewModel } from './WritersRoomWorkflowViewModel';
import { WorkflowProgressEvent } from '@/modules/chat/contracts/events';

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
  initialThreadId?: string;
}



export function WritersRoomChat({ projectId, initialThreadId }: WritersRoomChatProps) {
  const [messages, setMessages] = useState<{ id: string; role: 'user' | 'assistant'; content: string; }[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Workflow State ViewModel
  const [workflowState, setWorkflowState] = useState<WritersRoomWorkflowViewModel>({
    progress: { stage: 'request_received', status: 'pending' },
    perspectives: [],
  });

  const [assignedAgents, setAssignedAgents] = useState<any[]>([]);
  
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}/agents`);
        if (res.ok) {
          setAssignedAgents(await res.json());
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

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const clientMessageId = `msg-${Date.now()}`;
    const userMessage = { id: clientMessageId, role: 'user' as const, content: input };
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
          content: input,
          clientMessageId,
          threadId: initialThreadId,
          idempotencyKey: `idk-${clientMessageId}`
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.body) throw new Error('No readable stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let buffer = '';
      
      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep the last incomplete line in the buffer
          
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const event = JSON.parse(line);
              
              if (event.type === 'text.delta') {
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
      <div className="flex flex-col w-1/3 border border-white/10 rounded-lg p-4 bg-[var(--bg-panel)] shadow-sm h-full">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded-md border border-white/5 ${m.role === 'user' ? 'bg-blue-900/20 ml-8' : 'bg-white/5 mr-8'}`}>
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          ))}
        </div>
        
        <div className="flex flex-col gap-2">
          {isProcessing && (
            <div className="flex justify-end">
              <button onClick={cancelRequest} className="text-xs text-red-400 hover:text-red-300">Cancel processing</button>
            </div>
          )}
          <div className="flex gap-2">
            <input 
              type="text" 
              className="flex-1 border border-white/10 bg-[var(--bg-primary)] rounded px-3 py-2 focus:outline-none focus:border-[var(--accent-cyan)]"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isProcessing}
              placeholder="Type your message..."
            />
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 disabled:opacity-50 transition-colors"
              onClick={handleSend}
              disabled={isProcessing}
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Right Pane: Narrative Decision UI */}
      <div className="flex flex-col w-2/3 border border-white/10 rounded-lg p-4 bg-[var(--bg-panel)] shadow-sm h-full overflow-y-auto">
         <div className="flex justify-between items-start mb-4">
           <h2 className="text-xl font-bold text-[var(--accent-cyan)]">Gobernanza Narrativa (VONCLO)</h2>
           
           <div className="flex flex-col items-end">
             <h3 className="text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2">Equipo Asignado</h3>
             <div className="flex gap-2 max-w-sm overflow-x-auto pb-2">
               {assignedAgents.length === 0 ? (
                 <span className="text-xs text-white/40">Sin agentes asignados</span>
               ) : (
                 assignedAgents.map((agent) => (
                   <div key={agent.assignment.id} className="min-w-[200px]">
                     <AgentCard agent={agent} projectId={projectId} />
                   </div>
                 ))
               )}
             </div>
           </div>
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
    </div>
  );
}
