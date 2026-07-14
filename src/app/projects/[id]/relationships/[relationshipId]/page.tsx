"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import StoryPlan from '@/components/layout/StoryPlan';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';
import { RelationshipEditor } from '@/components/relationships/RelationshipEditor';
import { RelationshipViewModel } from '@/components/relationships/RelationshipViewModel';

export default function RelationshipEditorPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = (params?.id || params?.projectId) as string;
  const relationshipId = params?.relationshipId as string;
  
  const [draft, setDraft] = useState<RelationshipViewModel | null>(null);
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (relationshipId) {
      fetchRelationship();
    }
  }, [projectId, relationshipId]);

  const fetchRelationship = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/relationship-drafts/${relationshipId}`);
      if (res.ok) {
        const data = await res.json();
        
        setDraft({
          relationshipDraftId: data.draft.id,
          projectId,
          firstCharacter: {
            id: data.firstCharacter.id,
            name: data.firstCharacter.provisionalName || 'Desconocido',
            isArchived: !!data.firstCharacter.archivedAt
          },
          secondCharacter: {
            id: data.secondCharacter.id,
            name: data.secondCharacter.provisionalName || 'Desconocido',
            isArchived: !!data.secondCharacter.archivedAt
          },
          isArchived: !!data.draft.archivedAt,
          hasArchivedCharacter: !!data.firstCharacter.archivedAt || !!data.secondCharacter.archivedAt,
          isEditable: !data.draft.archivedAt && !data.firstCharacter.archivedAt && !data.secondCharacter.archivedAt,
          narrativeStatus: data.draft.status,
          progressCompleted: data.progress.completedSections || 0,
          progressTotal: 8,
          editorUrl: `/projects/${projectId}/relationships/${relationshipId}`,
          visibleLink: null,
        });
        
        // Transform fields mapping to match what RelationshipEditor expects
        const mappedFields = (data.fields || []).map((f: any) => ({
           id: f.fieldId,
           sectionKey: f.sectionKey,
           perspective: f.perspective,
           serverVersionId: f.latestVersion?.id || null,
           content: f.latestVersion?.content || '',
           answerStatus: f.latestVersion?.answerStatus || 'open',
           interactionMode: f.latestVersion?.interactionMode || 'manual',
           provenance: f.latestVersion?.provenance || 'user'
        }));
        
        setFields(mappedFields);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout 
        leftPanel={<StoryPlan />}
        rightPanel={<div className="p-8 text-[var(--text-secondary)]">El Writers Room está esperando...</div>}
      >
        <div className="p-8 text-[var(--text-secondary)]">Cargando editor de relación...</div>
      </AppLayout>
    );
  }

  if (!draft) {
    return (
      <AppLayout 
        leftPanel={<StoryPlan />}
        rightPanel={<div className="p-8 text-[var(--text-secondary)]">El Writers Room está esperando...</div>}
      >
        <div className="p-8 text-[var(--text-secondary)]">Relación no encontrada.</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      leftPanel={<StoryPlan />}
      rightPanel={<WritersRoomChat projectId={projectId} hideGovernance={true} targetName="Relación" defaultIntent="conversation" />}
    >
      <div className="flex flex-col h-full bg-zinc-50 dark:bg-zinc-950">
        {/* Sub-header navigation */}
        <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-3 flex items-center">
          <Link 
            href={`/projects/${projectId}/relationships`}
            className="flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Volver al Mapa
          </Link>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-hidden">
          <RelationshipEditor 
            draft={draft} 
            fields={fields} 
            onSaveField={() => fetchRelationship()} 
          />
        </div>
      </div>
    </AppLayout>
  );
}
