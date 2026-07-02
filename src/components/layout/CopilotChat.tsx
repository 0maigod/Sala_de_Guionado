"use client";

import React, { useState } from 'react';
import { Send, Sparkles, User, Brain, AlertCircle, Eye } from 'lucide-react';

export default function CopilotChat() {
  const [inputText, setInputText] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [isAgentMenuOpen, setIsAgentMenuOpen] = useState(false);

  const toggleAgent = (agentId: string) => {
    if (selectedAgents.includes(agentId)) {
      setSelectedAgents(selectedAgents.filter(id => id !== agentId));
    } else {
      setSelectedAgents([...selectedAgents, agentId]);
    }
  };

  const availableAgents = [
    { id: 'Screenwriter', label: 'Screenwriter', color: 'var(--accent-purple)' },
    { id: 'Continuity', label: 'Continuity Analyst', color: 'var(--accent-cyan)' },
    { id: 'Narrative', label: 'Narrative Architect', color: 'var(--accent-green)' },
  ];

  return (
    <div className="flex flex-col h-full bg-black/20">
      <div className="flex items-center justify-between p-4 border-b border-[var(--glass-border)] min-w-[384px]">
        <h2 className="font-semibold tracking-wide text-sm uppercase text-[var(--text-secondary)]">Writers Room</h2>
      </div>
      
      {/* Agent Analysis Console (Tabs) */}
      <div className="flex-1 overflow-y-auto p-4 min-w-[384px] space-y-4">
        
        <div className="text-center my-4">
          <span className="text-xs uppercase tracking-widest text-[var(--text-muted)] border-b border-[var(--glass-border)] pb-1">Escena 2 - Análisis de Impacto</span>
        </div>

        {/* Example Continuity Analyst output */}
        <div className="glass-panel p-4 rounded-xl border-l-2 border-l-[var(--accent-cyan)]">
          <div className="flex items-center gap-2 mb-2">
            <Eye size={16} className="text-[var(--accent-cyan)]" />
            <span className="text-xs font-bold uppercase text-[var(--text-primary)]">Continuity Analyst</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Si Ramiro fracasa en el truco, debes tener cuidado con el "Setup" del serrucho establecido en la escena 1. El serrucho estaba trabado, por lo que su fracaso es coherente narrativamente.
          </p>
        </div>

        {/* Example Screenwriter output */}
        <div className="glass-panel p-4 rounded-xl border-l-2 border-l-[var(--accent-purple)]">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-[var(--accent-purple)]" />
            <span className="text-xs font-bold uppercase text-[var(--text-primary)]">Screenwriter</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Sugiero que Quique intervenga no con magia, sino con dinero o caramelos para distraer a los niños. Esto refuerza su rol de "El Padrino" del pueblo y salva a Ramiro sin romper el canon.
          </p>
        </div>
        
      </div>

      {/* Chat Input Area */}
      <div className="p-4 border-t border-[var(--glass-border)] min-w-[384px] bg-[var(--bg-panel-hover)]">
        
        {/* Context / Target Indicator */}
        {/* Context / Target Indicator & Agent Multi-selector */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs px-2 py-1 rounded-md bg-[var(--accent-purple)]/20 text-[var(--accent-purple)] flex items-center gap-1 cursor-default opacity-80">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-purple)]"></span>
            Target: Beat 2
          </span>
          
          <div className="h-4 w-px bg-white/10 mx-1"></div>
          
          <span className="text-[10px] uppercase tracking-wider text-white/40 mr-1">Agents:</span>
          {availableAgents.map(agent => {
            const isSelected = selectedAgents.includes(agent.id);
            return (
              <button
                key={agent.id}
                onClick={() => toggleAgent(agent.id)}
                className={`text-xs px-2 py-1 rounded-md flex items-center gap-1 transition-all ${
                  isSelected 
                    ? `bg-[${agent.color}]/20 text-[${agent.color}] font-medium shadow-[0_0_8px_${agent.color}40]` 
                    : 'bg-white/5 text-[var(--text-muted)] hover:bg-white/10'
                }`}
                style={{ 
                  color: isSelected ? agent.color : undefined,
                  backgroundColor: isSelected ? `color-mix(in srgb, ${agent.color} 20%, transparent)` : undefined,
                  boxShadow: isSelected ? `0 0 8px color-mix(in srgb, ${agent.color} 40%, transparent)` : undefined
                }}
              >
                <Brain size={12} className={isSelected ? 'animate-pulse' : 'opacity-50'} />
                {agent.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type @ to specify an agent, or just ask for a change..."
            className="w-full bg-black/40 border border-[var(--glass-border)] rounded-xl py-3 px-4 pr-12 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-purple)] focus:ring-1 focus:ring-[var(--accent-purple)] resize-none h-20"
          />
          <button className="absolute right-2 bottom-2 p-2 rounded-lg bg-[var(--accent-purple)] text-white hover:bg-[var(--accent-purple)]/80 transition-colors">
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
