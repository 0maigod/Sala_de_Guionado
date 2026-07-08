import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import StoryPlan from '@/components/layout/StoryPlan';
import { WritersRoomChat } from '@/components/chat/WritersRoomChat';
import StoryPlanShell from '@/modules/story-plan/ui/StoryPlanShell';

export default async function ExplorationPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return (
    <AppLayout 
      leftPanel={<StoryPlan />}
      rightPanel={<WritersRoomChat projectId={resolvedParams.id} hideGovernance={true} targetName="Exploración" defaultIntent="conversation" />} 
    >
      <div className="w-full h-full bg-[var(--bg-primary)] overflow-y-auto p-8">
        <StoryPlanShell projectId={resolvedParams.id} />
      </div>
    </AppLayout>
  );
}
