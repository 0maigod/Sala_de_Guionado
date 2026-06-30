import { db } from '@/db';
import { proposalOperationDecisions, proposalOperations } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class DecideProposalOperationUseCase {
  async execute(params: { operationId: string; userId: string; decision: 'approved' | 'rejected' | 'modified'; modifiedPayload?: any; reason?: string }) {
    return await db.transaction(async (tx) => {
      const [operation] = await tx.select().from(proposalOperations).where(eq(proposalOperations.id, params.operationId));
      if (!operation) throw new Error('Operation not found');

      await tx.insert(proposalOperationDecisions).values({
        operationId: params.operationId,
        userId: params.userId,
        decision: params.decision,
        modifiedPayload: params.modifiedPayload,
        reason: params.reason
      });

      const newStatus = params.decision === 'approved' || params.decision === 'modified' ? 'approved' : 'rejected';
      
      await tx.update(proposalOperations)
        .set({ status: newStatus, payload: params.modifiedPayload || operation.payload })
        .where(eq(proposalOperations.id, params.operationId));

      return true;
    });
  }
}
