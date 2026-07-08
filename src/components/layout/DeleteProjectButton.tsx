"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';

export default function DeleteProjectButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to the project link
    e.stopPropagation(); // Stop event bubbling to the Link component
    if (!confirm('¿Estás seguro de que deseas eliminar este proyecto de manera permanente?')) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.refresh(); // Reload the dashboard list
      } else {
        console.error('Error deleting project');
        setIsDeleting(false);
      }
    } catch (e) {
      console.error(e);
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 text-[var(--text-tertiary)] hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
      title="Eliminar proyecto"
    >
      <Trash2 size={16} />
    </button>
  );
}
