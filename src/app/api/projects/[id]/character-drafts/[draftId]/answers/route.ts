import { NextResponse } from 'next/server';
import { SaveCharacterDraftAnswerUseCase } from '@/modules/characters/application/SaveCharacterDraftAnswerUseCase';
import { requireAuthenticatedUser } from '@/lib/auth';

export async function POST(request: Request, { params }: { params: Promise<{ id: string, draftId: string }> }) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const user = await requireAuthenticatedUser();
    const userId = user.id;
    
    const useCase = new SaveCharacterDraftAnswerUseCase();
    const version = await useCase.execute({
      projectId: resolvedParams.id,
      userId,
      draftId: resolvedParams.draftId,
      ...body
    });
    
    return NextResponse.json(version);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status || 500 });
  }
}
