import { NextRequest, NextResponse } from 'next/server';
import { ArchiveCharacterRelationshipDraftUseCase } from '@/modules/characters/application/relationships/ArchiveRestoreRelationshipDraftUseCase';

const archiveUseCase = new ArchiveCharacterRelationshipDraftUseCase();

export async function POST(req: NextRequest, props: { params: Promise<{ id: string, draftId: string }> }) {
  const params = await props.params;
  try {
    const userId = "current-user-id";
    const result = await archiveUseCase.execute(params.id, userId, params.draftId);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
