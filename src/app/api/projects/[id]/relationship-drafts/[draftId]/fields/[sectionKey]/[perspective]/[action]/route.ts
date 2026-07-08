import { NextRequest, NextResponse } from 'next/server';
import { ApplyRelationshipFieldCandidateUseCase } from '@/modules/characters/application/relationships/ApplyRelationshipFieldCandidateUseCase';
import { RequestRelationshipFieldCandidateUseCase } from '@/modules/characters/application/relationships/RequestRelationshipFieldCandidateUseCase';
import { SaveRelationshipDraftFieldUseCase } from '@/modules/characters/application/relationships/SaveRelationshipDraftFieldUseCase';
import { AgreeRelationshipDraftFieldUseCase } from '@/modules/characters/application/relationships/AgreeRelationshipDraftFieldUseCase';
import { LeaveRelationshipDraftFieldOpenUseCase } from '@/modules/characters/application/relationships/LeaveRelationshipDraftFieldOpenUseCase';
import { requireAuthenticatedUser } from '@/lib/auth';

const saveUseCase = new SaveRelationshipDraftFieldUseCase();
const applyUseCase = new ApplyRelationshipFieldCandidateUseCase(saveUseCase);
const requestUseCase = new RequestRelationshipFieldCandidateUseCase();
const agreeUseCase = new AgreeRelationshipDraftFieldUseCase(saveUseCase);
const leaveOpenUseCase = new LeaveRelationshipDraftFieldOpenUseCase(saveUseCase);

export async function POST(req: NextRequest, props: { params: Promise<{ id: string, draftId: string, sectionKey: string, perspective: string, action: string }> }) {
  const params = await props.params;
  try {
    const user = await requireAuthenticatedUser();
    const userId = user.id;
    const body = await req.json();

    const { id: projectId, draftId, sectionKey, perspective, action } = params;

    if (action === 'apply-candidate') {
      const { clientActionId, candidate, baseFieldVersionId } = body;
      const result = await applyUseCase.execute(projectId, userId, draftId, sectionKey, perspective, clientActionId, candidate, baseFieldVersionId);
      return NextResponse.json(result);
    } 
    
    if (action === 'request-candidate') {
      const { agentId } = body;
      const result = await requestUseCase.execute(projectId, userId, draftId, sectionKey, perspective, agentId);
      return NextResponse.json(result);
    }

    if (action === 'agree') {
       const { clientActionId, data } = body;
       const result = await agreeUseCase.execute(projectId, userId, draftId, sectionKey, perspective, clientActionId, data);
       return NextResponse.json(result);
    }

    if (action === 'leave-open') {
       const { clientActionId, data } = body;
       const result = await leaveOpenUseCase.execute(projectId, userId, draftId, sectionKey, perspective, clientActionId, data);
       return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 404 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
