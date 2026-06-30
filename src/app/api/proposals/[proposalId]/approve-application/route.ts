import { NextResponse } from 'next/server';
import { ApproveProposalForApplicationUseCase } from '@/modules/impact/application/ApproveProposalForApplicationUseCase';

const USER_ID = '00000000-0000-0000-0000-000000000001';

export async function POST(req: Request, { params }: { params: Promise<{ proposalId: string }> | { proposalId: string } }) {
  try {
    const proposalId = (await params).proposalId;
    const body = await req.json().catch(() => ({}));
    
    const useCase = new ApproveProposalForApplicationUseCase();
    const result = await useCase.execute({
      proposalId,
      userId: USER_ID,
      clientActionId: body.clientActionId || `act-${Date.now()}`
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error approving proposal for application:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
