import { NextResponse } from 'next/server';
import { CreateCharacterDraftUseCase } from '@/modules/characters/application/CreateCharacterDraftUseCase';
import { GetCharacterDraftsStateUseCase } from '@/modules/characters/application/GetCharacterDraftsStateUseCase';
import { requireAuthenticatedUser } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await requireAuthenticatedUser();
  const userId = user.id;
  
  const useCase = new GetCharacterDraftsStateUseCase();
  const drafts = await useCase.execute(resolvedParams.id);
  
  return NextResponse.json(drafts);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const user = await requireAuthenticatedUser();
  const userId = user.id;
  
  const useCase = new CreateCharacterDraftUseCase();
  const draftId = await useCase.execute(resolvedParams.id, userId);
  
  return NextResponse.json({ id: draftId });
}
