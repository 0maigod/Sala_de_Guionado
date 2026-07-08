import { NextRequest, NextResponse } from 'next/server';
import { CreateCharacterRelationshipDraftUseCase } from '@/modules/characters/application/relationships/CreateCharacterRelationshipDraftUseCase';
import { GetCharacterRelationshipDraftsStateUseCase } from '@/modules/characters/application/relationships/GetCharacterRelationshipDraftsStateUseCase';

import { requireAuthenticatedUser } from '@/lib/auth';

const getUseCase = new GetCharacterRelationshipDraftsStateUseCase();
const createUseCase = new CreateCharacterRelationshipDraftUseCase();

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuthenticatedUser();
    const userId = user.id;
    const state = await getUseCase.execute(params.id, userId);
    return NextResponse.json(state);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuthenticatedUser();
    const userId = user.id;
    const body = await req.json();
    
    if (!body.charAId || !body.charBId) {
      return NextResponse.json({ error: "Both characters required" }, { status: 400 });
    }

    const result = await createUseCase.execute(params.id, userId, body.charAId, body.charBId);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
