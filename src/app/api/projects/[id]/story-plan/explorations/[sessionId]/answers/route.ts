import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';
import { SaveExplorationAnswerUseCase } from '@/modules/story-plan/application/SaveExplorationAnswerUseCase';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sessionId: string }> | { id: string; sessionId: string } }
) {
  const resolvedParams = await params;
  const projectId = resolvedParams.id;
  const sessionId = resolvedParams.sessionId;

  try {
    const user = await requireAuthenticatedUser();
    await requireProjectMembership(projectId, user.id);

    const body = await request.json();
    const { 
      questionKey, 
      questionnaireVersion, 
      content, 
      status, 
      interactionMode, 
      clientActionId, 
      baseAnswerVersionId, 
      sourceMessageIds,
      structuredData 
    } = body;

    if (!questionKey || !questionnaireVersion || !content || !status || !interactionMode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const useCase = new SaveExplorationAnswerUseCase();
    const newVersion = await useCase.execute({
      projectId,
      userId: user.id,
      sessionId,
      questionKey,
      questionnaireVersion,
      content,
      status,
      interactionMode,
      clientActionId,
      baseAnswerVersionId,
      sourceMessageIds,
      structuredData
    });

    return NextResponse.json({ version: newVersion });
  } catch (error: any) {
    console.error('Error saving exploration answer:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
