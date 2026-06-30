import { db } from '@/db';
import { changeProposals } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class ApproveProposalForDryRunUseCase {
  async execute(params: { proposalId: string }) {
    return await db.transaction(async (tx) => {
      const [proposal] = await tx.select().from(changeProposals).where(eq(changeProposals.id, params.proposalId));
      if (!proposal) throw new Error('Proposal not found');

      if (proposal.status === 'approved_for_dry_run') {
        return { success: true, message: 'Already approved for dry run' };
      }

      if (proposal.status !== 'draft') {
        throw new Error('Solo una propuesta en draft puede ser aprobada para dry-run');
      }

      const [updated] = await tx.update(changeProposals)
        .set({ status: 'approved_for_dry_run' })
        .where(eq(changeProposals.id, params.proposalId))
        .returning();

      return updated;
    });
  }
}
