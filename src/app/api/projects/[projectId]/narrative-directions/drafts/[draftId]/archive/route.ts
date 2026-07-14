import { NextResponse } from 'next/server';
import { ArchiveRestoreNarrativeDirectionDraftUseCase } from '@/modules/narrative_directions/application/ArchiveRestoreNarrativeDirectionDraftUseCase';

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export async function PATCH(request: Request, context: { params: Promise<{ projectId: string, draftId: string }> }) {
  try {
    const { projectId, draftId } = await context.params;
    const userId = MOCK_USER_ID;
    const { action } = await request.json();

    const useCase = new ArchiveRestoreNarrativeDirectionDraftUseCase();
    const draft = await useCase.execute(projectId, userId, draftId, action);

    return NextResponse.json({ data: draft });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
