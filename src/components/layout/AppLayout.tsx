"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, MessageSquare, BookOpen, Settings, LayoutDashboard } from 'lucide-react';
import StoryPlan from './StoryPlan';
import CopilotChat from './CopilotChat';

export default function AppLayout({ 
  children,
  leftPanel,
  rightPanel
}: { 
  children: React.ReactNode,
  leftPanel?: React.ReactNode,
  rightPanel?: React.ReactNode
}) {
  const params = useParams();
  const projectId = params?.projectId as string | undefined;

  const [isCanonOpen, setIsCanonOpen] = useState(true);
  const [isCopilotOpen, setIsCopilotOpen] = useState(true);

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
      
      {/* 1. Toolbar de Navegación Fija */}
      <div className="w-16 flex flex-col items-center py-4 glass-panel border-y-0 border-l-0 z-20">
        <div className="mb-8">
          {/* Logo Placeholder */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-cyan)] shadow-[var(--glass-shadow)] flex items-center justify-center font-bold text-lg">
            S
          </div>
        </div>
        
        <nav className="flex flex-col gap-6 flex-1 w-full items-center">
          <Link href="/projects" className="text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors">
            <LayoutDashboard size={24} />
          </Link>
          <button className="text-[var(--accent-purple)] transition-colors relative">
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1 h-8 bg-[var(--accent-purple)] rounded-r-full"></div>
            <BookOpen size={24} />
          </button>
          <button className="text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors">
            <MessageSquare size={24} />
          </button>
          <Link href={`/settings/openclaw${projectId ? `?projectId=${projectId}` : ''}`} className="text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors mt-6" title="Configuración de OpenClaw">
            <Settings size={24} />
          </Link>
        </nav>
      </div>

      {/* 2. El Canon (Story Plan) - Colapsable */}
      <div 
        className={`glass-panel border-y-0 border-l-0 transition-all duration-300 ease-in-out flex flex-col relative z-10 ${
          isCanonOpen ? 'w-80 opacity-100' : 'w-0 opacity-0 overflow-hidden'
        }`}
      >
        {leftPanel || <StoryPlan />}
      </div>

      {/* 3. El Área de Trabajo (Beat Plan / Script) */}
      <div className="flex-1 flex flex-col min-w-0 relative z-0">
        <header className="h-14 border-b border-[var(--glass-border)] glass-panel border-x-0 border-t-0 flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsCanonOpen(!isCanonOpen)}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {isCanonOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsCopilotOpen(!isCopilotOpen)}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {isCopilotOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
            </button>
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* 4. El Copiloto / Writers Room - Colapsable */}
      <div 
        className={`glass-panel border-y-0 border-r-0 transition-all duration-300 ease-in-out flex flex-col relative z-10 ${
          isCopilotOpen ? 'w-96 opacity-100' : 'w-0 opacity-0 overflow-hidden'
        }`}
      >
        {rightPanel || <CopilotChat />}
      </div>

    </div>
  );
}
