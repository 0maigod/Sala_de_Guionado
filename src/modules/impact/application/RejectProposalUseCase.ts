import { db } from '../../../db';
import { changeProposals, changeRequests, showrunnerRuns } from '../../../db/schema';
import { eq } from 'drizzle-orm';

export interface RejectProposalInput {
  proposalId: string;
  userId: string;
  reason: string;
}

export class RejectProposalUseCase {
  async execute(input: RejectProposalInput) {
    const [proposal] = await db.select().from(changeProposals).where(eq(changeProposals.id, input.proposalId));
    if (!proposal) {
      throw new Error(`Proposal not found: ${input.proposalId}`);
    }

    if (proposal.status !== 'draft' && proposal.status !== 'approved_for_dry_run') {
      throw new Error(`Cannot reject proposal in status: ${proposal.status}`);
    }

    await db.update(changeProposals)
      .set({ status: 'rejected', rejectionReason: input.reason })
      .where(eq(changeProposals.id, input.proposalId));

    if (proposal.showrunnerRunId) {
      const [run] = await db.select().from(showrunnerRuns).where(eq(showrunnerRuns.id, proposal.showrunnerRunId));
      if (run) {
        await db.update(changeRequests)
          .set({ status: 'rejected' })
          .where(eq(changeRequests.id, run.changeRequestId));
      }
    }

    return { proposalId: input.proposalId, status: 'rejected' };
  }
}
