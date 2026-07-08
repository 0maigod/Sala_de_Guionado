import { db } from '@/db';
import { changeRequests, changeProposals, proposalBatches, proposalOperations, scenes, sceneVersions, revisions } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { ShowrunnerResult } from '../../ai/domain/ShowrunnerContracts';

export class CompileProposalOperationsUseCase {
  async execute(params: {
    changeRequestId: string;
    reportId: string;
    showrunnerRunId: string;
    showrunnerResult: ShowrunnerResult;
  }) {
    return await db.transaction(async (tx) => {
      const [req] = await tx.select().from(changeRequests).where(eq(changeRequests.id, params.changeRequestId));
      if (!req) throw new Error('Change request not found');

      // Create Proposal
      const [proposal] = await tx.insert(changeProposals).values({
        reportId: params.reportId,
        showrunnerRunId: params.showrunnerRunId,
        proposalLineageId: req.id,
        proposalNumber: 1,
        proposalVersion: 1,
        baseRevisionId: req.baseRevisionId,
        status: 'draft'
      }).returning();

      // Create Batch
      const [batch] = await tx.insert(proposalBatches).values({
        proposalId: proposal.id,
        name: 'VONCLO Compiled Batch 1',
        sequence: 1
      }).returning();

      // Translate Showrunner changes to technical operations
      for (const change of params.showrunnerResult.proposedChanges) {
        let targetEntityId = null;
        let expectedEntityVersionId = null;

        if (change.targetReference) {
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (uuidRegex.test(change.targetReference)) {
            targetEntityId = change.targetReference;
          } else if (change.targetType === 'scene') {
            // Find the scene by sceneCode within this project
            const [scene] = await tx.select()
              .from(scenes)
              .where(and(eq(scenes.projectId, req.projectId), eq(scenes.sceneCode, change.targetReference)));
            
            if (scene) {
              targetEntityId = scene.id;
              
              // Find the latest version of this scene
              const [latestVersion] = await tx.select()
                .from(sceneVersions)
                .where(eq(sceneVersions.sceneId, scene.id))
                .orderBy(desc(sceneVersions.id)) // Simplified version picking for MVP; ideally order by revision sequence or link to baseRevisionId
                .limit(1);

              if (latestVersion) {
                expectedEntityVersionId = latestVersion.id;
              }
            }
          }
        }

        const isRewriteScene = change.action === 'rewrite scene';

        await tx.insert(proposalOperations).values({
          batchId: batch.id,
          operationType: change.action,
          targetEntityId,
          targetEntityType: change.targetType,
          expectedEntityVersionId,
          payload: {
            intention: change.intention,
            rationale: change.rationale,
            proposedContent: change.proposedContent,
            originalReference: change.targetReference
          },
          status: isRewriteScene ? 'pending' : 'not_applicable'
        });
      }

      await tx.update(changeRequests).set({ status: 'proposed' }).where(eq(changeRequests.id, req.id));

      return proposal;
    });
  }
}
