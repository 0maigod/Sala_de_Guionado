import { redirect } from 'next/navigation';

export default async function StoryPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  redirect(`/projects/${resolvedParams.id}/story-plan/exploration`);
}
