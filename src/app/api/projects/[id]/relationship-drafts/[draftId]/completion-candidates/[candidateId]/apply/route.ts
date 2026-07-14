import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { ApplyRelationshipCompletionCandidateUseCase } from '@/modules/characters/application/relationships/ApplyRelationshipCompletionCandidateUseCase';

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string; draftId: string; candidateId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const params = await props.params;
    const { id: projectId, draftId, candidateId } = params;

    const body = await req.json();
    const { selectedFields, clientActionId } = body;

    const useCase = new ApplyRelationshipCompletionCandidateUseCase();
    const result = await useCase.execute(
      projectId,
      user.id,
      draftId,
      candidateId,
      clientActionId,
      selectedFields
    );

    if (result.success === false && (result as any).code === 'RELATIONSHIP_COMPLETION_CONFLICT') {
      return NextResponse.json({ error: 'Conflict', conflicts: (result as any).conflicts }, { status: 409 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error applying relationship candidate:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
