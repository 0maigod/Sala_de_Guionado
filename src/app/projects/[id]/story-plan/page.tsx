import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import StoryPlanShell from '@/modules/story-plan/ui/StoryPlanShell';
import StoryPlan from '@/components/layout/StoryPlan';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';
export default async function StoryPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  // En el MVP, asumiremos que CopilotChat se renderiza normalmente.
  // Podríamos pasarle un contexto si fuera necesario (como el threadId activo), pero como es Client Component, 
  // es posible que el mismo CopilotChat se hidrate si le enseñamos a leer el "thread" global del proyecto,
  // o modificar `WritersRoomChat` para que tome un prop de 'target'. Por ahora renderizamos layout standard.

  return (
    <AppLayout 
      leftPanel={<StoryPlan />}
      rightPanel={<WritersRoomChat projectId={resolvedParams.id} hideGovernance={true} targetName="Story Plan" defaultIntent="conversation" />} 
    >
      <StoryPlanShell projectId={resolvedParams.id} />
    </AppLayout>
  );
}
