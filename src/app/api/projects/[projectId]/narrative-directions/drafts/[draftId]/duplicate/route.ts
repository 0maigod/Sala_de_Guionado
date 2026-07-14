import { NextResponse } from 'next/server';
import { DuplicateNarrativeDirectionDraftUseCase } from '@/modules/narrative_directions/application/DuplicateNarrativeDirectionDraftUseCase';
import crypto from 'crypto';

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export async function POST(request: Request, context: { params: Promise<{ projectId: string, draftId: string }> }) {
  try {
    const { projectId, draftId } = await context.params;
    const userId = MOCK_USER_ID;
    const { newTitle } = await request.json();

    const useCase = new DuplicateNarrativeDirectionDraftUseCase();
    const draft = await useCase.execute(projectId, userId, draftId, newTitle, crypto.randomUUID());

    return NextResponse.json({ data: draft });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
