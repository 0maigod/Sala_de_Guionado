import { NextResponse } from 'next/server';
import { SelectNarrativeDirectionForNextStageUseCase } from '@/modules/narrative_directions/application/SelectNarrativeDirectionForNextStageUseCase';

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export async function PATCH(request: Request, context: { params: Promise<{ projectId: string, draftId: string }> }) {
  try {
    const { projectId, draftId } = await context.params;
    const userId = MOCK_USER_ID;
    const { clientActionId } = await request.json();

    // Since we don't pass explorationId explicitly in the route, we need to extract it from the active exploration or find it.
    // However, the use case requires explorationId. Let's look it up or update the route to receive it.
    // The easiest way is to look it up here since draftId is unique.
    
    // Quick look up of explorationId
    const { db } = await import('@/db');
    const { narrativeDirectionDrafts } = await import('@/db/schema');
    const { eq } = await import('drizzle-orm');
    
    const [draft] = await db.select().from(narrativeDirectionDrafts).where(eq(narrativeDirectionDrafts.id, draftId));
    if (!draft) throw new Error("Draft not found");

    const useCase = new SelectNarrativeDirectionForNextStageUseCase();
    const exploration = await useCase.execute(projectId, userId, draft.explorationId, draftId, clientActionId);

    return NextResponse.json({ data: exploration });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
