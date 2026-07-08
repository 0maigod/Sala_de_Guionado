"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FolderPlus } from 'lucide-react';

export default function CreateProjectButton() {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    const projectName = prompt('Nombre del nuevo proyecto:', 'Nuevo Proyecto');
    if (!projectName) return;

    setIsCreating(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: projectName }),
      });
      
      if (res.ok) {
        const project = await res.json();
        // Redirect to the new project's story plan page
        router.push(`/projects/${project.id}/story-plan`);
      } else {
        console.error('Error creating project');
        setIsCreating(false);
      }
    } catch (e) {
      console.error(e);
      setIsCreating(false);
    }
  };

  return (
    <button 
      onClick={handleCreate}
      disabled={isCreating}
      className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-[var(--border-primary)] hover:border-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/5 rounded-xl p-8 transition-colors text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] min-h-[160px] cursor-pointer"
    >
      <FolderPlus size={32} />
      <span className="font-semibold">
        {isCreating ? 'Creando...' : 'Crear proyecto'}
      </span>
    </button>
  );
}
