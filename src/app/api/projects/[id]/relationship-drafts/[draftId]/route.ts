import { NextRequest, NextResponse } from 'next/server';
import { GetCharacterRelationshipDraftStateUseCase } from '@/modules/characters/application/relationships/GetCharacterRelationshipDraftStateUseCase';
import { requireAuthenticatedUser } from '@/lib/auth';

const getDraftUseCase = new GetCharacterRelationshipDraftStateUseCase();

export async function GET(req: NextRequest, props: { params: Promise<{ id: string, draftId: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuthenticatedUser();
    const userId = user.id;
    const state = await getDraftUseCase.execute(params.id, userId, params.draftId);
    return NextResponse.json(state);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
