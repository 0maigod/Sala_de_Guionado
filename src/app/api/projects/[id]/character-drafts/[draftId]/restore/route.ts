import { NextResponse } from 'next/server';
import { RestoreCharacterDraftUseCase } from '@/modules/characters/application/RestoreCharacterDraftUseCase';

export async function POST(request: Request, { params }: { params: Promise<{ id: string, draftId: string }> }) {
  try {
    const resolvedParams = await params;
    const useCase = new RestoreCharacterDraftUseCase();
    const updated = await useCase.execute(resolvedParams.id, resolvedParams.draftId);
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
