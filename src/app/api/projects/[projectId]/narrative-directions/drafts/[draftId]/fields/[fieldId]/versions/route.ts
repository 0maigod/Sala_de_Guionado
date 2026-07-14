import { NextResponse } from 'next/server';
import { SaveNarrativeDirectionFieldUseCase } from '@/modules/narrative_directions/application/SaveNarrativeDirectionFieldUseCase';

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export async function POST(request: Request, context: { params: Promise<{ projectId: string, draftId: string, fieldId: string }> }) {
  try {
    const { projectId, draftId, fieldId } = await context.params;
    const userId = MOCK_USER_ID;
    const data = await request.json();

    if (!data.clientActionId) {
      return NextResponse.json({ error: 'clientActionId is required' }, { status: 400 });
    }

    const useCase = new SaveNarrativeDirectionFieldUseCase();
    const version = await useCase.execute(projectId, userId, draftId, fieldId, {
      content: data.content,
      structuredData: data.structuredData,
      answerStatus: data.answerStatus,
      interactionMode: data.interactionMode,
      provenance: data.provenance,
      baseFieldVersionId: data.baseFieldVersionId,
    }, data.clientActionId);

    return NextResponse.json({ data: version });
  } catch (error: any) {
    console.error(error);
    const status = error.message.includes('409') ? 409 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}
