import { NextRequest, NextResponse } from 'next/server';
import { SaveRelationshipDraftFieldUseCase } from '@/modules/characters/application/relationships/SaveRelationshipDraftFieldUseCase';
import { ConflictError } from '@/modules/characters/application/relationships/SaveRelationshipDraftFieldUseCase';
import { requireAuthenticatedUser } from '@/lib/auth';

const saveUseCase = new SaveRelationshipDraftFieldUseCase();

export async function POST(req: NextRequest, props: { params: Promise<{ id: string, draftId: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuthenticatedUser();
    const userId = user.id;
    const body = await req.json();

    const { sectionKey, perspective, clientActionId, data } = body;

    if (!sectionKey || !perspective || !clientActionId || !data) {
       return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await saveUseCase.execute(
      params.id,
      userId,
      params.draftId,
      sectionKey,
      perspective,
      clientActionId,
      data
    );

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Error saving field:', err);
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
