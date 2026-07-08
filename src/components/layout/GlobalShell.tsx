"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ChevronDown, FolderOpen, Plus, User as UserIcon } from 'lucide-react';
import { AuthenticatedUser } from '@/lib/auth';

type Project = {
  id: string;
  name: string | null;
  createdAt: Date;
};

export default function GlobalShell({
  user,
  projects,
}: {
  user: AuthenticatedUser;
  projects: Project[];
}) {
  const router = useRouter();
  const params = useParams();
  const currentProjectId = (params?.id || params?.projectId) as string | undefined;
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const activeProject = projects.find(p => p.id === currentProjectId);

  // Requirement 9: Si una ejecución no puede continuar desacoplada, pedir confirmación antes de cancelarla.
  // Note: For MVP, we can listen to beforeunload, but since it's Next.js SPA navigation, 
  // we would ideally need a router context or interceptor.
  // Since App Router doesn't have native route change interceptors yet, 
  // we will trust the `GlobalShell` dropdown click to check a global `window.isProcessing` flag.

  const handleProjectSelect = (projectId: string) => {
    // Basic protection against accidental navigation if processing
    if (typeof window !== 'undefined' && (window as any).isProcessing) {
      if (!confirm('Hay una ejecución de IA en curso. Si cambias de proyecto, se cancelará. ¿Deseas continuar?')) {
        return;
      }
    }
    
    setIsDropdownOpen(false);
    // Explicit URLs for stages (Req 12: Definir /projects/:projectId/story-plan como resumen o router y usar URLs explícitas)
    router.push(`/projects/${projectId}/story-plan`);
  };

  const handleCreate = async () => {
    const projectName = prompt('Nombre del nuevo proyecto:', 'Nuevo Proyecto');
    if (!projectName) {
      setIsDropdownOpen(false);
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: projectName }),
      });
      if (res.ok) {
        const project = await res.json();
        setIsDropdownOpen(false);
        router.push(`/projects/${project.id}/story-plan`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="h-12 w-full bg-[var(--bg-secondary)] border-b border-[var(--border-primary)] flex items-center justify-between px-4 z-50">
      
      {/* Project Selector */}
      <div className="relative">
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-2 hover:bg-[var(--bg-hover)] px-3 py-1.5 rounded-md transition-colors"
        >
          <FolderOpen size={16} className="text-[var(--text-secondary)]" />
          <span className="font-semibold text-sm">
            {activeProject ? (activeProject.name || 'Proyecto sin título') : 'Sala de Guionistas'}
          </span>
          <ChevronDown size={14} className="text-[var(--text-tertiary)]" />
        </button>

        {isDropdownOpen && (
          <div className="absolute top-full left-0 mt-1 w-64 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-md shadow-lg overflow-hidden flex flex-col z-50">
            <div className="p-2 border-b border-[var(--border-primary)]">
              <span className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-2">Tus Proyectos</span>
            </div>
            
            <div className="max-h-60 overflow-y-auto">
              {projects.length === 0 && (
                <div className="px-4 py-3 text-sm text-[var(--text-secondary)] italic">
                  No hay proyectos accesibles.
                </div>
              )}
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleProjectSelect(p.id)}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-[var(--bg-hover)] transition-colors ${p.id === currentProjectId ? 'bg-[var(--accent-purple)]/10 text-[var(--accent-purple)] font-medium' : 'text-[var(--text-primary)]'}`}
                >
                  {p.name || 'Proyecto sin título'}
                </button>
              ))}
            </div>

            <div className="p-2 border-t border-[var(--border-primary)]">
              <button 
                className="w-full flex items-center gap-2 px-2 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] transition-colors rounded-md hover:bg-[var(--bg-hover)]"
                onClick={handleCreate}
                disabled={isCreating}
              >
                <Plus size={16} />
                {isCreating ? 'Creando...' : 'Crear nuevo proyecto'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Avatar */}
      <div className="relative">
        <button 
          onClick={() => setIsAvatarOpen(!isAvatarOpen)}
          className="flex items-center gap-2 hover:bg-[var(--bg-hover)] p-1 rounded-full transition-colors"
          title={user.name || 'Usuario'}
        >
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full border border-[var(--border-primary)]" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[var(--accent-purple)]/20 text-[var(--accent-purple)] flex items-center justify-center font-bold text-xs border border-[var(--accent-purple)]/30">
              {user.name ? user.name.substring(0, 2).toUpperCase() : <UserIcon size={14} />}
            </div>
          )}
        </button>

        {isAvatarOpen && (
          <div className="absolute top-full right-0 mt-1 w-56 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-md shadow-lg overflow-hidden flex flex-col z-50">
            <div className="p-4 border-b border-[var(--border-primary)] flex flex-col gap-1">
              <span className="text-sm font-bold truncate">{user.name || 'Usuario Autenticado'}</span>
              {user.email && <span className="text-xs text-[var(--text-secondary)] truncate">{user.email}</span>}
            </div>
            <div className="p-2">
              <button className="w-full text-left px-2 py-2 text-sm text-[var(--text-secondary)] hover:text-white transition-colors rounded-md hover:bg-[var(--bg-hover)]">
                Configuración
              </button>
              <button className="w-full text-left px-2 py-2 text-sm text-red-400 hover:text-red-300 transition-colors rounded-md hover:bg-red-950/30">
                Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
      
    </div>
  );
}
