"use client";

import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

export function OpenClawAgentList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams?.get('projectId');

  const [agents, setAgents] = useState<any[]>([]);
  const [projectAssignments, setProjectAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync Modal State
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [rawAgents, setRawAgents] = useState<any[]>([]);
  const [loadingRaw, setLoadingRaw] = useState(false);

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSpecialty, setEditSpecialty] = useState('');

  const fetchAgents = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/settings/openclaw/agents');
      const data = await res.json();
      if (Array.isArray(data)) {
        setAgents(data);
      } else if (data && data.error) {
        setErrorMsg(data.error);
        setAgents([]);
      } else {
        setAgents([]);
      }

      if (projectId) {
        const pRes = await fetch(`/api/projects/${projectId}/agents`);
        const pData = await pRes.json();
        if (Array.isArray(pData)) {
          setProjectAssignments(pData);
        }
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [projectId]);

  const openSyncModal = async () => {
    setIsSyncModalOpen(true);
    setLoadingRaw(true);
    try {
      const res = await fetch('/api/settings/openclaw/agents/raw');
      const data = await res.json();
      setRawAgents(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingRaw(false);
    }
  };

  const handleAddRawAgent = async (rawAgent: any) => {
    try {
      await fetch('/api/settings/openclaw/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalAgentId: rawAgent.externalAgentId,
          displayName: rawAgent.externalAgentId,
          workspaceId: rawAgent.workspaceId,
          model: rawAgent.model,
          status: 'available'
        })
      });
      await fetchAgents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este agente del catálogo? (Si tiene historial o está asignado, podría fallar)')) return;
    try {
      const res = await fetch(`/api/settings/openclaw/agents/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errorData = await res.json();
        alert(`Error al eliminar: ${errorData.error}`);
        return;
      }
      await fetchAgents();
    } catch (e: any) {
      alert(`Error de red: ${e.message}`);
      console.error(e);
    }
  };

  const startEditing = (agent: any) => {
    setEditingId(agent.id);
    setEditName(agent.displayNameSnapshot);
    setEditSpecialty(agent.metadataJson?.specialty || '');
  };

  const saveEditing = async (id: string) => {
    try {
      await fetch(`/api/settings/openclaw/agents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayNameSnapshot: editName, specialty: editSpecialty })
      });
      setEditingId(null);
      await fetchAgents();
    } catch (e) {
      console.error(e);
    }
  };

  const toggleProjectAssignment = async (agent: any, isAssigned: boolean) => {
    try {
      if (isAssigned) {
        // Remove assignment
        await fetch(`/api/projects/${projectId}/agents?connectionId=${agent.id}`, { method: 'DELETE' });
      } else {
        // Add assignment
        await fetch(`/api/projects/${projectId}/agents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ connectionId: agent.id })
        });
      }
      await fetchAgents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch('/api/settings/openclaw/agents/sync', { method: 'POST' });
      await fetchAgents();
    } catch (e) {
      console.error(e);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="p-6 text-[var(--text-primary)]">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="p-2 hover:bg-white/5 rounded-full transition-colors text-[var(--text-secondary)] hover:text-white"
            title="Volver"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold">Catálogo de Agentes (OpenClaw)</h1>
        </div>
        <button 
          onClick={openSyncModal} 
          disabled={loadingRaw}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded transition disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loadingRaw ? 'animate-spin' : ''}`} />
          Sincronizar Catálogo
        </button>
      </div>

      <div className="bg-[var(--bg-panel)] border border-white/10 rounded-lg shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="p-3">Nombre / Identidad</th>
              <th className="p-3">Workspace</th>
              <th className="p-3">Modelo</th>
              <th className="p-3">Especialidad</th>
              <th className="p-3">Estado</th>
              {projectId && <th className="p-3 text-center">En Proyecto</th>}
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={projectId ? 7 : 6} className="p-4 text-center">Cargando...</td></tr>
            ) : errorMsg ? (
              <tr><td colSpan={projectId ? 7 : 6} className="p-4 text-center text-red-400">Error: {errorMsg}</td></tr>
            ) : agents.length === 0 ? (
              <tr><td colSpan={projectId ? 7 : 6} className="p-4 text-center">No hay agentes en el catálogo.</td></tr>
            ) : agents.map(agent => {
              const isEditing = editingId === agent.id;
              const isAssigned = projectAssignments.some(p => p.assignment.externalAgentConnectionId === agent.id);

              return (
                <tr key={agent.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="p-3 font-medium">
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="bg-black/50 border border-white/20 rounded px-2 py-1 text-sm w-full focus:outline-none focus:border-blue-400"
                      />
                    ) : (
                      agent.displayNameSnapshot
                    )}
                  </td>
                  <td className="p-3 text-sm text-[var(--text-muted)] truncate max-w-xs" title={agent.workspaceIdSnapshot}>{agent.workspaceIdSnapshot || 'N/A'}</td>
                  <td className="p-3 text-sm text-[var(--text-muted)]">{agent.modelSnapshot || 'N/A'}</td>
                  <td className="p-3">
                    {isEditing ? (
                      <select 
                        value={editSpecialty}
                        onChange={e => setEditSpecialty(e.target.value)}
                        className="bg-black/50 border border-white/20 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-400 text-white"
                      >
                        <option value="">(Ninguna)</option>
                        <option value="showrunner">Showrunner</option>
                        <option value="specialist">Specialist</option>
                        <option value="evaluator">Evaluator</option>
                      </select>
                    ) : (
                      <span className="text-sm px-2 py-1 bg-white/5 rounded border border-white/10 text-white/80">{agent.metadataJson?.specialty || 'specialist'}</span>
                    )}
                  </td>
                  <td className="p-3">
                    {agent.status === 'available' ? (
                      <span className="flex items-center gap-1 text-green-400 text-sm"><CheckCircle className="w-4 h-4"/> Disponible</span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-400 text-sm"><XCircle className="w-4 h-4"/> No disponible</span>
                    )}
                  </td>
                  {projectId && (
                    <td className="p-3 text-center">
                      <button 
                        onClick={() => toggleProjectAssignment(agent, isAssigned)}
                        className={`w-10 h-5 rounded-full relative transition-colors ${isAssigned ? 'bg-blue-500' : 'bg-white/20'}`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${isAssigned ? 'left-5.5 right-0.5' : 'left-0.5'}`} style={{ transform: isAssigned ? 'translateX(18px)' : 'translateX(0)' }}></div>
                      </button>
                    </td>
                  )}
                  <td className="p-3 text-right">
                    {isEditing ? (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditingId(null)} className="text-xs px-2 py-1 bg-white/10 hover:bg-white/20 rounded">Cancelar</button>
                        <button onClick={() => saveEditing(agent.id)} className="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded text-white">Guardar</button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEditing(agent)} className="text-xs text-[var(--accent-cyan)] hover:underline">Editar</button>
                        <button onClick={() => handleDeleteAgent(agent.id)} className="text-xs text-red-400 hover:underline">Eliminar</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isSyncModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--bg-panel)] border border-[var(--glass-border)] rounded-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
              <h2 className="text-xl font-bold">Agentes Disponibles en OpenClaw</h2>
              <button onClick={() => setIsSyncModalOpen(false)} className="text-white/50 hover:text-white">✕</button>
            </div>
            
            <div className="overflow-y-auto p-4 flex-1">
              {loadingRaw ? (
                <div className="text-center p-8">Escaneando catálogo global...</div>
              ) : rawAgents.length === 0 ? (
                <div className="text-center p-8 text-white/50">No se encontraron agentes en OpenClaw.</div>
              ) : (
                <div className="flex flex-col gap-3">
                  {rawAgents.map(raw => {
                    const alreadyInCatalog = agents.some(a => a.externalAgentId === raw.externalAgentId);
                    return (
                      <div key={raw.externalAgentId} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg">
                        <div>
                          <h3 className="font-bold text-lg">{raw.externalAgentId}</h3>
                          <div className="text-sm text-white/50">{raw.model} • {raw.workspaceId}</div>
                        </div>
                        {alreadyInCatalog ? (
                          <span className="text-green-400 text-sm flex items-center gap-1"><CheckCircle className="w-4 h-4"/> En catálogo</span>
                        ) : (
                          <button 
                            onClick={() => handleAddRawAgent(raw)}
                            className="bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30 hover:bg-[var(--accent-cyan)]/30 px-3 py-1.5 rounded text-sm transition-colors"
                          >
                            Añadir al catálogo
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="p-4 border-t border-white/10 flex justify-end bg-black/20">
              <button onClick={() => setIsSyncModalOpen(false)} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded transition-colors">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
