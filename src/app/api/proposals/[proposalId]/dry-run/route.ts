import { NextResponse } from 'next/server';
import { DryRunProposalUseCase } from '@/modules/impact/application/DryRunProposalUseCase';
import { db } from '@/db';
import { changeProposals } from '@/db/schema';
import { eq } from 'drizzle-orm';

const USER_ID = '00000000-0000-0000-0000-000000000001';

export async function POST(req: Request, { params }: { params: Promise<{ proposalId: string }> | { proposalId: string } }) {
  try {
    const proposalId = (await params).proposalId;
    const useCase = new DryRunProposalUseCase();
    const result = await useCase.execute({
      proposalId,
      userId: USER_ID,
    });

    // We store the dry run result on the proposal for the frontend to read
    await db.update(changeProposals)
      .set({ dryRunResultJson: result })
      .where(eq(changeProposals.id, proposalId));

    // Map to ViewModel for frontend
    const viewModel = {
      success: result.status === 'passed',
      warnings: result.warnings.map(w => w.message),
      blockingConflicts: result.conflicts.map(c => c.message),
      operationsCount: result.operationCount,
      operations: result.operations.map(op => ({
        entityId: op.targetCode || op.targetId,
        entityType: op.targetType,
        operation: op.action,
        validationStatus: op.status,
        reason: op.reason,
        diff: op.before || op.after ? {
          before: op.before ? JSON.stringify(op.before, null, 2) : undefined,
          after: op.after ? JSON.stringify(op.after, null, 2) : undefined,
        } : undefined
      }))
    };

    return NextResponse.json(viewModel);
  } catch (error: any) {
    console.error('Error executing dry run:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
