"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Lock, Unlock, Users, Globe, Book } from 'lucide-react';

type AccordionItemProps = {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
};

const AccordionItem = ({ title, icon, children, defaultOpen = false }: AccordionItemProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[var(--glass-border)] last:border-b-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 text-sm font-medium text-[var(--text-primary)] hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-secondary)]">{icon}</span>
          {title}
        </div>
        <span className="text-[var(--text-muted)]">
          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </span>
      </button>
      {isOpen && (
        <div className="px-3 pb-3">
          {children}
        </div>
      )}
    </div>
  );
};

export default function StoryPlan() {
  const [isLocked, setIsLocked] = useState(true);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-[var(--glass-border)] min-w-[320px]">
        <h2 className="font-semibold tracking-wide text-sm uppercase text-[var(--text-secondary)]">Story Plan</h2>
        <button 
          onClick={() => setIsLocked(!isLocked)}
          className={`p-1.5 rounded-md transition-colors ${
            isLocked 
              ? 'bg-[var(--accent-red)]/10 text-[var(--accent-red)] hover:bg-[var(--accent-red)]/20' 
              : 'bg-[var(--accent-green)]/10 text-[var(--accent-green)] hover:bg-[var(--accent-green)]/20'
          }`}
          title={isLocked ? "Canon Locked" : "Canon Unlocked (Edit Mode)"}
        >
          {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto min-w-[320px]">
        {/* Accordions */}
        <AccordionItem title="Inicio del plan" icon={<Book size={16} />} defaultOpen={true}>
          <div className="space-y-1 mt-1">
            <div className="p-2 rounded bg-white/5 text-sm cursor-pointer hover:bg-white/10 transition-colors border border-[var(--accent-purple)]">
              <span className="font-medium text-[var(--accent-purple)] block">1. Semilla</span>
            </div>
            <div className="p-2 rounded text-sm cursor-not-allowed opacity-50 border border-transparent">
              <span className="font-medium block text-[var(--text-secondary)]">2. Exploración</span>
            </div>
            <div className="p-2 rounded text-sm cursor-not-allowed opacity-50 border border-transparent">
              <span className="font-medium block text-[var(--text-secondary)]">3. Direcciones</span>
            </div>
            <div className="p-2 rounded text-sm cursor-not-allowed opacity-50 border border-transparent">
              <span className="font-medium block text-[var(--text-secondary)]">4. Base inicial</span>
            </div>
          </div>
        </AccordionItem>

        <AccordionItem title="Characters" icon={<Users size={16} />}>
          <div className="space-y-2 mt-2">
            <div className="p-2 rounded bg-white/5 text-sm cursor-pointer hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
              <span className="font-medium text-[var(--accent-cyan)] block">Ramiro</span>
              <span className="text-xs text-[var(--text-muted)]">A professional bank clerk and aspiring 'classic' magician...</span>
            </div>
            <div className="p-2 rounded bg-white/5 text-sm cursor-pointer hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
              <span className="font-medium text-[var(--accent-cyan)] block">Quique</span>
              <span className="text-xs text-[var(--text-muted)]">The jovial, all-knowing 'Padrino' of the town...</span>
            </div>
          </div>
        </AccordionItem>
        
        <AccordionItem title="World Building" icon={<Globe size={16} />}>
          <div className="p-2 text-xs text-[var(--text-muted)]">World rules and locations go here.</div>
        </AccordionItem>
        
        <AccordionItem title="Thematic Questions" icon={<Book size={16} />}>
          <div className="p-2 text-xs text-[var(--text-muted)]">Core themes and arcs go here.</div>
        </AccordionItem>
      </div>
    </div>
  );
}
