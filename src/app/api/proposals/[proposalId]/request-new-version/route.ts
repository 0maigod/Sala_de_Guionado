import { NextResponse } from 'next/server';
import { RequestProposalRevisionUseCase } from '@/modules/impact/application/RequestProposalRevisionUseCase';

const USER_ID = '00000000-0000-0000-0000-000000000001';

export async function POST(req: Request, { params }: { params: Promise<{ proposalId: string }> | { proposalId: string } }) {
  try {
    const body = await req.json();
    const { feedback, clientActionId } = body;

    if (!feedback) {
      return NextResponse.json({ error: 'Feedback is required' }, { status: 400 });
    }

    const useCase = new RequestProposalRevisionUseCase();
    const result = await useCase.execute({
      proposalId: (await params).proposalId,
      userId: USER_ID,
      feedback
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error requesting new proposal version:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
