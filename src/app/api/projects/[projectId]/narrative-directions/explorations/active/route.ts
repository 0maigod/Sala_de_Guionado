import { NextResponse } from 'next/server';
import { GetActiveNarrativeDirectionExplorationUseCase } from '@/modules/narrative_directions/application/GetActiveNarrativeDirectionExplorationUseCase';
import { CreateNarrativeDirectionExplorationUseCase } from '@/modules/narrative_directions/application/CreateNarrativeDirectionExplorationUseCase';

// TODO: Replace with real auth
const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export async function GET(request: Request, context: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await context.params;
    const userId = MOCK_USER_ID; // Replace with getSession

    const useCase = new GetActiveNarrativeDirectionExplorationUseCase();
    const result = await useCase.execute(projectId, userId);

    if (!result) {
      return NextResponse.json({ data: null });
    }

    return NextResponse.json({ data: result });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await context.params;
    const userId = MOCK_USER_ID;
    const { questionnaireKey, questionnaireVersion } = await request.json();

    const useCase = new CreateNarrativeDirectionExplorationUseCase();
    const exploration = await useCase.execute(projectId, userId, questionnaireKey, questionnaireVersion);

    return NextResponse.json({ data: exploration });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
