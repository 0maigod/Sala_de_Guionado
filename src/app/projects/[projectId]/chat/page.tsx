import AppLayout from '@/components/layout/AppLayout';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';

export default async function ProjectChatPage({ params }: { params: Promise<{ projectId: string }> | { projectId: string } }) {
  const resolvedParams = await params;
  return (
    <AppLayout>
      <div className="h-full flex flex-col">
        <h1 className="text-2xl font-bold tracking-tight mb-4 text-white">Sala de Guionistas - Gobernanza</h1>
        <div className="flex-1 bg-[var(--bg-secondary)] border border-white/5 rounded-2xl overflow-hidden relative shadow-2xl">
          <WritersRoomChat projectId={resolvedParams.projectId} />
        </div>
      </div>
    </AppLayout>
  );
}
