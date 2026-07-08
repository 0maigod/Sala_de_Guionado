import { NextResponse } from 'next/server';
import { ReorderCharacterDraftsUseCase } from '@/modules/characters/application/ReorderCharacterDraftsUseCase';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const useCase = new ReorderCharacterDraftsUseCase();
    const updated = await useCase.execute({
      projectId: resolvedParams.id,
      drafts: body.drafts
    });
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
