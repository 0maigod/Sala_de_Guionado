import { NextResponse } from 'next/server';
import { ArchiveCharacterDraftUseCase } from '@/modules/characters/application/ArchiveCharacterDraftUseCase';

export async function POST(request: Request, { params }: { params: Promise<{ id: string, draftId: string }> }) {
  try {
    const resolvedParams = await params;
    const useCase = new ArchiveCharacterDraftUseCase();
    const updated = await useCase.execute(resolvedParams.id, resolvedParams.draftId);
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
