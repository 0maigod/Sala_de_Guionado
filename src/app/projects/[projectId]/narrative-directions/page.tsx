'use client';

import React from 'react';
import NarrativeDirectionsWorkspace from '@/components/narrative-directions/NarrativeDirectionsWorkspace';

export default async function NarrativeDirectionsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const resolvedParams = await params;
  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-white overflow-hidden">
      <header className="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 shrink-0">
        <h1 className="text-lg font-semibold tracking-tight">Direcciones Narrativas</h1>
      </header>
      <main className="flex-1 overflow-auto p-4">
        <NarrativeDirectionsWorkspace projectId={resolvedParams.projectId} />
      </main>
    </div>
  );
}
