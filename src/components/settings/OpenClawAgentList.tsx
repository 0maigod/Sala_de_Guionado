"use client";

import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, XCircle } from 'lucide-react';

export function OpenClawAgentList() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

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
        <h1 className="text-2xl font-bold">Catálogo de Agentes (OpenClaw)</h1>
        <button 
          onClick={handleSync} 
          disabled={syncing}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded transition disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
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
              <th className="p-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="p-4 text-center">Cargando...</td></tr>
            ) : errorMsg ? (
              <tr><td colSpan={4} className="p-4 text-center text-red-400">Error: {errorMsg}</td></tr>
            ) : agents.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center">No hay agentes descubiertos.</td></tr>
            ) : agents.map(agent => (
              <tr key={agent.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                <td className="p-3 font-medium">{agent.displayNameSnapshot}</td>
                <td className="p-3 text-sm text-[var(--text-muted)] truncate max-w-xs" title={agent.workspaceIdSnapshot}>{agent.workspaceIdSnapshot || 'N/A'}</td>
                <td className="p-3 text-sm text-[var(--text-muted)]">{agent.modelSnapshot || 'N/A'}</td>
                <td className="p-3">
                  {agent.status === 'available' ? (
                    <span className="flex items-center gap-1 text-green-400 text-sm"><CheckCircle className="w-4 h-4"/> Disponible</span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-400 text-sm"><XCircle className="w-4 h-4"/> No disponible</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
