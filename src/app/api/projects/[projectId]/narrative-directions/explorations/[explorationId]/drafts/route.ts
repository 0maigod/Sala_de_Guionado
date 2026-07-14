import { NextResponse } from 'next/server';
import { CreateNarrativeDirectionDraftUseCase } from '@/modules/narrative_directions/application/CreateNarrativeDirectionDraftUseCase';

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export async function POST(request: Request, context: { params: Promise<{ projectId: string, explorationId: string }> }) {
  try {
    const { projectId, explorationId } = await context.params;
    const userId = MOCK_USER_ID;
    const { title, position } = await request.json();

    const useCase = new CreateNarrativeDirectionDraftUseCase();
    const draft = await useCase.execute(projectId, userId, explorationId, title, position);

    return NextResponse.json({ data: draft });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
