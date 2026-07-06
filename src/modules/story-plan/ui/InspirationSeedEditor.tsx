"use client";

import React, { useState } from 'react';
import { InspirationSourceType } from '../../domain/StoryPlanContracts';
import { Loader2 } from 'lucide-react';

interface InspirationSeedEditorProps {
  sourceType: InspirationSourceType;
  initialText?: string;
  initialUrl?: string;
  isSubmitting: boolean;
  onSubmit: (data: { originalText: string; sourceUrl?: string }) => void;
  disabled?: boolean;
}

export default function InspirationSeedEditor({
  sourceType,
  initialText = '',
  initialUrl = '',
  isSubmitting,
  onSubmit,
  disabled = false,
}: InspirationSeedEditorProps) {
  const [text, setText] = useState(initialText);
  const [url, setUrl] = useState(initialUrl);

  const isUrlRequired = sourceType === 'news' || sourceType === 'image';
  
  const isValid = () => {
    if (isUrlRequired && !url.trim()) return false;
    if (sourceType === 'idea' && !text.trim()) return false;
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid()) {
      onSubmit({ originalText: text, sourceUrl: url });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 mt-8 p-6 glass-panel border border-[var(--glass-border)] rounded-2xl w-full">
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-semibold text-[var(--text-primary)]">
          {sourceType === 'idea' && '¿De qué trata tu idea?'}
          {sourceType === 'news' && 'Ingresá el enlace a la noticia'}
          {sourceType === 'image' && 'Ingresá el enlace a la imagen'}
          {sourceType === 'character' && 'Describí al personaje'}
          {sourceType === 'prior_project' && '¿De qué trataba el proyecto anterior?'}
        </h3>
        <p className="text-sm text-[var(--text-muted)]">
          Esta información se guarda como inspiración, no es canon. La Sala la usará para explorar direcciones.
        </p>
      </div>

      {isUrlRequired && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-[var(--text-secondary)]">URL (Obligatorio)</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={disabled || isSubmitting}
            placeholder="https://..."
            className="w-full bg-black/20 border border-[var(--glass-border)] rounded-lg p-3 text-sm focus:outline-none focus:border-[var(--accent-purple)] text-[var(--text-primary)] transition-colors"
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-[var(--text-secondary)]">
          {isUrlRequired ? 'Notas adicionales (Opcional)' : 'Descripción (Obligatorio)'}
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled || isSubmitting}
          placeholder="Escribe todo lo que tengas en mente..."
          rows={6}
          className="w-full bg-black/20 border border-[var(--glass-border)] rounded-lg p-3 text-sm focus:outline-none focus:border-[var(--accent-purple)] text-[var(--text-primary)] transition-colors resize-none"
        />
      </div>

      <div className="flex justify-end pt-4 border-t border-[var(--glass-border)]">
        <button
          type="submit"
          disabled={!isValid() || disabled || isSubmitting}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-cyan)] text-white font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting && <Loader2 size={18} className="animate-spin" />}
          Empezar exploración
        </button>
      </div>
    </form>
  );
}
