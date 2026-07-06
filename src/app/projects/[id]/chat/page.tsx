import AppLayout from '@/components/layout/AppLayout';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';
import { MessageSquare } from 'lucide-react';

export default async function ProjectChatPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const resolvedParams = await params;
  return (
    <AppLayout rightPanel={<WritersRoomChat projectId={resolvedParams.id} />}>
      <div className="h-full flex flex-col items-center justify-center text-[var(--text-secondary)]">
        <MessageSquare size={48} className="mb-4 opacity-50" />
        <h1 className="text-xl font-bold tracking-tight mb-2">Sala de Guionistas</h1>
        <p className="max-w-md text-center text-sm">Utiliza el panel derecho para interactuar con VONCLO y los especialistas.</p>
      </div>
    </AppLayout>
  );
}
