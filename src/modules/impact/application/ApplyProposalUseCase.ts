import { db } from '@/db';
import { changeProposals, proposalBatches, proposalOperations, proposalDryRuns, projects, revisions, scenes, sceneVersions, auditEvents, changeRequests } from '@/db/schema';
import { eq, inArray, desc } from 'drizzle-orm';
import * as crypto from 'crypto';

export class ApplyProposalUseCase {
  async execute(params: { proposalId: string; userId: string; clientActionId: string }) {
    return await db.transaction(async (tx) => {
      const [proposal] = await tx.select().from(changeProposals).where(eq(changeProposals.id, params.proposalId));
      if (!proposal) throw new Error('Proposal not found');

      if (proposal.status === 'applied') {
        return { success: true, message: 'Already applied' }; // Idempotency
      }

      if (proposal.status !== 'approved_for_application') {
        throw new Error(`Cannot apply proposal from state: ${proposal.status}`);
      }

      // Revalidate project current revision
      const [request] = await tx.select().from(changeRequests).where(eq(changeRequests.id, proposal.proposalLineageId));
      if (!request) throw new Error('Lineage request not found');
      
      const [project] = await tx.select().from(projects).where(eq(projects.id, request.projectId));
      if (!project) throw new Error('Project not found');

      if (project.currentRevisionId !== proposal.baseRevisionId) {
        throw new Error(`Optimistic concurrency failure: Project is at ${project.currentRevisionId}, proposal is based on ${proposal.baseRevisionId}`);
      }

      // Revalidate operations fingerprint
      const batches = await tx.select().from(proposalBatches).where(eq(proposalBatches.proposalId, proposal.id));
      const batchIds = batches.map(b => b.id);
      const operations = batchIds.length > 0 
        ? await tx.select().from(proposalOperations).where(inArray(proposalOperations.batchId, batchIds))
        : [];

      const hash = crypto.createHash('sha256');
      hash.update(JSON.stringify(operations.map(o => ({ id: o.id, v: o.expectedEntityVersionId }))));
      const currentFingerprint = hash.digest('hex');

      const [dryRun] = await tx.select().from(proposalDryRuns).where(eq(proposalDryRuns.proposalId, proposal.id)).orderBy(desc(proposalDryRuns.createdAt)).limit(1);
      
      if (!dryRun || dryRun.operationsFingerprint !== currentFingerprint || dryRun.status !== 'passed') {
        throw new Error('Operations fingerprint mismatch or no valid dry run found');
      }

      // Create new Revision
      const nextRevisionNumber = 2; // For MVP, we can just hardcode or query max + 1. Let's do simple query.
      const [lastRevision] = await tx.select().from(revisions).where(eq(revisions.projectId, project.id)).orderBy(desc(revisions.revisionNumber)).limit(1);
      const newRevisionNumber = lastRevision ? lastRevision.revisionNumber + 1 : 1;

      const [newRevision] = await tx.insert(revisions).values({
        projectId: project.id,
        revisionNumber: newRevisionNumber,
        parentRevisionId: proposal.baseRevisionId,
        authorId: params.userId,
        reason: request.intentText
      }).returning();

      // Apply operations
      for (const op of operations) {
        if (op.operationType === 'rewrite' && op.targetEntityType === 'scene') {
          // Verify expected version again
          const [sceneVer] = await tx.select().from(sceneVersions).where(eq(sceneVersions.id, op.expectedEntityVersionId!));
          if (!sceneVer) throw new Error(`Missing expected scene version ${op.expectedEntityVersionId}`);

          // Append new scene version
          await tx.insert(sceneVersions).values({
            sceneId: op.targetEntityId!,
            revisionId: newRevision.id,
            position: sceneVer.position,
            heading: (op.payload as any).proposedContent.heading || sceneVer.heading,
            summary: sceneVer.summary,
            content: (op.payload as any).proposedContent.body || (op.payload as any).proposedContent
          });
        }
      }

      // Update project current revision
      await tx.update(projects).set({ currentRevisionId: newRevision.id }).where(eq(projects.id, project.id));

      // Mark proposal applied
      await tx.update(changeProposals).set({ status: 'applied' }).where(eq(changeProposals.id, proposal.id));

      // Audit event
      await tx.insert(auditEvents).values({
        projectId: project.id,
        userId: params.userId,
        action: 'APPLY_PROPOSAL',
        details: { proposalId: proposal.id, newRevisionId: newRevision.id, clientActionId: params.clientActionId }
      });

      return { success: true, newRevisionId: newRevision.id };
    });
  }
}
