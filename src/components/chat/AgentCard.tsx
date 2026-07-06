import React, { useState } from 'react';

export function AgentCard({ agent, projectId, isSelected, onToggleSelect }: { agent: any, projectId: string, isSelected?: boolean, onToggleSelect?: () => void }) {
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatResponse, setChatResponse] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleDirectChat = async () => {
    if (!chatInput.trim()) return;
    setIsSending(true);
    setChatResponse('');
    try {
      const res = await fetch(`/api/projects/${projectId}/agents/${agent.assignment.id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: chatInput })
      });
      const data = await res.json();
      if (res.ok) setChatResponse(data.response);
      else setChatResponse(`Error: ${data.error}`);
    } catch (e: any) {
      setChatResponse(`Error: ${e.message}`);
    }
    setIsSending(false);
  };

  return (
    <div className={`border rounded p-3 mb-2 transition-colors ${isSelected ? 'border-[var(--accent-purple)] bg-[var(--accent-purple)]/10' : 'border-white/10 bg-white/5'}`}>
      <div className="flex justify-between items-center cursor-pointer" onClick={onToggleSelect}>
        <strong className="text-[var(--text-primary)] select-none flex items-center gap-2">
          {agent.conn.displayNameSnapshot}
          {isSelected && <span className="text-xs bg-[var(--accent-purple)] text-white px-1.5 rounded">Selected</span>}
        </strong>
        <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded capitalize">{agent.assignment.executionRole}</span>
      </div>
      <div className="text-xs text-[var(--text-muted)] mt-1 flex justify-between">
        <span className={agent.conn.status === 'available' ? 'text-green-400' : 'text-red-400'}>{agent.conn.status}</span>
        <span>{agent.assignment.required ? 'Obligatorio' : 'Opcional'}</span>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={() => setShowChat(!showChat)} className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded">
          {showChat ? 'Cerrar Chat' : 'Hablar Directamente'}
        </button>
      </div>
      {showChat && (
        <div className="mt-2 pt-2 border-t border-white/10">
          <textarea
            className="w-full bg-black/20 border border-white/10 rounded p-2 text-sm text-[var(--text-primary)] mb-2 focus:outline-none focus:border-blue-500"
            rows={2}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Escribe un mensaje directo a este agente..."
          />
          <button onClick={handleDirectChat} disabled={isSending} className="w-full text-xs bg-blue-600 hover:bg-blue-500 text-white rounded py-1.5 disabled:opacity-50">
            {isSending ? 'Enviando...' : 'Enviar'}
          </button>
          {chatResponse && (
            <div className="mt-2 p-2 bg-black/40 text-sm rounded max-h-48 overflow-y-auto whitespace-pre-wrap text-[var(--text-primary)] border border-white/5">
              {chatResponse}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
