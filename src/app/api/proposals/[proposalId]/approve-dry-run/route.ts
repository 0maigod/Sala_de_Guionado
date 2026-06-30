import { NextResponse } from 'next/server';
import { ApproveProposalForDryRunUseCase } from '@/modules/impact/application/ApproveProposalForDryRunUseCase';

const USER_ID = '00000000-0000-0000-0000-000000000001';

export async function POST(req: Request, { params }: { params: Promise<{ proposalId: string }> | { proposalId: string } }) {
  try {
    const useCase = new ApproveProposalForDryRunUseCase();
    const result = await useCase.execute({
      proposalId: (await params).proposalId,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error approving proposal for dry run:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
