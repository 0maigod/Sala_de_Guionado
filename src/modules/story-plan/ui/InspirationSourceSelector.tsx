"use client";

import React from 'react';
import { Lightbulb, Newspaper, Image as ImageIcon, User, FolderArchive } from 'lucide-react';
import { InspirationSourceType } from '../../domain/StoryPlanContracts';

interface InspirationSourceSelectorProps {
  selected: InspirationSourceType | null;
  onSelect: (type: InspirationSourceType) => void;
  disabled?: boolean;
}

const SOURCES: { type: InspirationSourceType; label: string; icon: React.ReactNode }[] = [
  { type: 'idea', label: 'Tengo una idea', icon: <Lightbulb size={24} /> },
  { type: 'news', label: 'Vi una noticia', icon: <Newspaper size={24} /> },
  { type: 'image', label: 'Tengo una imagen', icon: <ImageIcon size={24} /> },
  { type: 'character', label: 'Tengo un personaje', icon: <User size={24} /> },
  { type: 'prior_project', label: 'Retomar proyecto', icon: <FolderArchive size={24} /> },
];

export default function InspirationSourceSelector({ selected, onSelect, disabled }: InspirationSourceSelectorProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
      {SOURCES.map((source) => {
        const isSelected = selected === source.type;
        return (
          <button
            key={source.type}
            onClick={() => onSelect(source.type)}
            disabled={disabled}
            aria-selected={isSelected}
            className={`
              flex flex-col items-center justify-center p-4 rounded-xl border transition-all
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              ${isSelected 
                ? 'border-[var(--accent-purple)] bg-[var(--accent-purple)]/10 text-[var(--text-primary)]' 
                : 'border-[var(--glass-border)] bg-white/5 text-[var(--text-secondary)] hover:bg-white/10 hover:border-white/20'
              }
            `}
          >
            <div className={`mb-3 ${isSelected ? 'text-[var(--accent-purple)]' : ''}`}>
              {source.icon}
            </div>
            <span className="text-sm font-medium text-center">{source.label}</span>
          </button>
        );
      })}
    </div>
  );
}
