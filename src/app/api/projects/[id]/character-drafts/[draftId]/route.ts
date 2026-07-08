import { NextResponse } from 'next/server';
import { GetCharacterDraftExplorationStateUseCase } from '@/modules/characters/application/GetCharacterDraftExplorationStateUseCase';
import { RenameCharacterDraftUseCase } from '@/modules/characters/application/RenameCharacterDraftUseCase';

export async function GET(request: Request, { params }: { params: Promise<{ id: string, draftId: string }> }) {
  const resolvedParams = await params;
  const useCase = new GetCharacterDraftExplorationStateUseCase();
  const state = await useCase.execute(resolvedParams.id, resolvedParams.draftId);
  
  if (!state) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(state);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string, draftId: string }> }) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const useCase = new RenameCharacterDraftUseCase();
    const updated = await useCase.execute(resolvedParams.id, resolvedParams.draftId, body.provisionalName);
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
