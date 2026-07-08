"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Lock, Unlock, Users, Globe, Book, Plus } from 'lucide-react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';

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
  const params = useParams();
  const pathname = usePathname();
  const projectId = (params?.id || params?.projectId) as string;

  const isStoryPlanActive = pathname?.includes('/story-plan');
  const isCharactersActive = pathname?.includes('/characters');
  const isRelationshipsActive = pathname?.includes('/relationships');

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
        <AccordionItem title="Diseño de la Historia" icon={<Book size={16} />} defaultOpen={true}>
          <div className="space-y-1 mt-1">
            <Link href={`/projects/${projectId}/story-plan`} className="block">
              <div className={`p-2 rounded text-sm cursor-pointer hover:bg-white/10 transition-colors border ${isStoryPlanActive ? 'bg-white/5 border-[var(--accent-purple)]' : 'border-transparent'}`}>
                <span className={`font-medium block ${isStoryPlanActive ? 'text-[var(--accent-purple)]' : 'text-[var(--text-secondary)]'}`}>1. Semilla & Exploración</span>
              </div>
            </Link>
            <Link href={`/projects/${projectId}/characters`} className="block">
              <div className={`p-2 rounded text-sm cursor-pointer hover:bg-white/10 transition-colors border ${isCharactersActive ? 'bg-white/5 border-[var(--accent-purple)]' : 'border-transparent'}`}>
                <span className={`font-medium block ${isCharactersActive ? 'text-[var(--accent-purple)]' : 'text-[var(--text-secondary)]'}`}>2. Personajes</span>
              </div>
            </Link>
            <Link href={`/projects/${projectId}/relationships`} className="block">
              <div className={`p-2 rounded text-sm cursor-pointer hover:bg-white/10 transition-colors border ${isRelationshipsActive ? 'bg-white/5 border-[var(--accent-purple)]' : 'border-transparent'}`}>
                <span className={`font-medium block ${isRelationshipsActive ? 'text-[var(--accent-purple)]' : 'text-[var(--text-secondary)]'}`}>3. Mapa de relaciones</span>
              </div>
            </Link>
            <div className="p-2 rounded text-sm cursor-not-allowed opacity-50 border border-transparent">
              <span className="font-medium block text-[var(--text-secondary)]">4. Estructura</span>
            </div>
            <div className="p-2 rounded text-sm cursor-not-allowed opacity-50 border border-transparent">
              <span className="font-medium block text-[var(--text-secondary)]">5. Biblia Inicial</span>
            </div>
          </div>
        </AccordionItem>
      </div>
    </div>
  );
}
