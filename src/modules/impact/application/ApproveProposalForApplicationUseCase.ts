import { db } from '@/db';
import { changeProposals } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export class ApproveProposalForApplicationUseCase {
  async execute(params: { proposalId: string; userId: string; clientActionId: string }) {
    return await db.transaction(async (tx) => {
      const [proposal] = await tx.select().from(changeProposals).where(eq(changeProposals.id, params.proposalId));
      if (!proposal) throw new Error('Proposal not found');

      if (proposal.status === 'approved_for_application') {
        return { success: true, message: 'Already approved' }; // Idempotency
      }

      if (proposal.status !== 'dry_run_passed') {
        throw new Error(`Cannot approve for application from state: ${proposal.status}`);
      }

      await tx.update(changeProposals)
        .set({ status: 'approved_for_application' })
        .where(eq(changeProposals.id, proposal.id));

      return { success: true };
    });
  }
}
