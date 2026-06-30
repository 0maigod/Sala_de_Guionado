import { NextResponse } from 'next/server';
import { RejectProposalUseCase } from '@/modules/impact/application/RejectProposalUseCase';

// TODO: Replace with real auth once implemented. Using fixed internal user for MVP.
const USER_ID = '00000000-0000-0000-0000-000000000001';

export async function POST(req: Request, { params }: { params: Promise<{ proposalId: string }> | { proposalId: string } }) {
  try {
    const body = await req.json();
    const { reason, clientActionId } = body;

    if (!reason) {
      return NextResponse.json({ error: 'Reason is required' }, { status: 400 });
    }

    // TODO: implement idempotency using clientActionId

    const useCase = new RejectProposalUseCase();
    const result = await useCase.execute({
      proposalId: (await params).proposalId,
      userId: USER_ID,
      reason
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error rejecting proposal:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
