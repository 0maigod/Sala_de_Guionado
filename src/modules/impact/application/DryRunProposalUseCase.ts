import { db } from '@/db';
import { changeProposals, proposalBatches, proposalOperations, scenes, sceneVersions, proposalDryRuns } from '@/db/schema';
import { eq, inArray, desc } from 'drizzle-orm';
import * as crypto from 'crypto';
import { DryRunResult, DryRunOperationResult } from '../domain/DryRunResult';

export class DryRunProposalUseCase {
  async execute(params: { proposalId: string, userId: string }): Promise<DryRunResult> {
    return await db.transaction(async (tx) => {
      const [proposal] = await tx.select().from(changeProposals).where(eq(changeProposals.id, params.proposalId));
      if (!proposal) throw new Error('Proposal not found');

      if (proposal.status === 'dry_run_passed' || proposal.status === 'dry_run_failed') {
        const [existing] = await tx.select().from(proposalDryRuns)
          .where(eq(proposalDryRuns.proposalId, proposal.id))
          .orderBy(desc(proposalDryRuns.createdAt)).limit(1);
        if (existing && existing.resultJson) {
           return existing.resultJson as DryRunResult;
        }
      }

      if (proposal.status !== 'approved_for_dry_run') {
        throw new Error('Proposal must be approved_for_dry_run to execute dry-run');
      }

      const batches = await tx.select().from(proposalBatches).where(eq(proposalBatches.proposalId, proposal.id));
      const batchIds = batches.map(b => b.id);
      
      const operations = batchIds.length > 0 
        ? await tx.select().from(proposalOperations).where(inArray(proposalOperations.batchId, batchIds))
        : [];

      const result: DryRunResult = {
        status: 'passed',
        operationCount: operations.length,
        validOperationCount: 0,
        warningCount: 0,
        conflictCount: 0,
        operations: [],
        warnings: [],
        conflicts: [],
        canonMutated: false,
      };

      if (operations.length === 0) {
        result.status = 'failed';
        result.conflicts.push({ message: 'No operations found in this proposal.' });
        result.conflictCount++;
      }

      for (const op of operations) {
        let opResult: DryRunOperationResult = {
          operationId: op.id,
          targetType: op.targetEntityType,
          action: op.operationType,
          status: 'invalid',
          targetId: op.targetEntityId || undefined,
        };

        if (op.operationType !== 'rewrite' || op.targetEntityType !== 'scene') {
          opResult.reason = 'unsupported_operation';
          result.status = 'failed';
          result.conflicts.push({ message: `Operación ${op.id} no está soportada (${op.operationType} ${op.targetEntityType})` });
          result.conflictCount++;
          result.operations.push(opResult);
          continue;
        }

        if (!op.targetEntityId || !op.expectedEntityVersionId) {
          opResult.reason = `La operación esperaba la versión de la escena pero faltan referencias (targetEntityId: ${op.targetEntityId})`;
          result.status = 'failed';
          result.conflicts.push({ message: `Falta contexto para la operación ${op.id}.` });
          result.conflictCount++;
          result.operations.push(opResult);
          continue;
        }

        const [scene] = await tx.select().from(scenes).where(eq(scenes.id, op.targetEntityId));
        const [sceneVersion] = await tx.select().from(sceneVersions).where(eq(sceneVersions.id, op.expectedEntityVersionId));

        if (!scene || !sceneVersion) {
          opResult.reason = 'Entidad no encontrada en el canon o versión obsoleta';
          result.status = 'failed';
          result.conflicts.push({ message: `Entidad no encontrada para op ${op.id}` });
          result.conflictCount++;
          result.operations.push(opResult);
          continue;
        }

        opResult.targetCode = scene.sceneCode;
        opResult.before = sceneVersion.content;
        opResult.after = (op.payload as any).proposedContent;
        opResult.status = 'valid';
        result.validOperationCount++;
        result.operations.push(opResult);
      }

      const hash = crypto.createHash('sha256');
      hash.update(JSON.stringify(operations.map(o => ({ id: o.id, v: o.expectedEntityVersionId }))));
      const fingerprint = hash.digest('hex');

      await tx.insert(proposalDryRuns).values({
        proposalId: proposal.id,
        baseRevisionId: proposal.baseRevisionId,
        status: result.status,
        resultJson: result as any,
        operationsFingerprint: fingerprint,
        userId: params.userId,
      });

      if (result.status === 'passed') {
        await tx.update(changeProposals).set({ status: 'dry_run_passed' }).where(eq(changeProposals.id, proposal.id));
      } else {
        await tx.update(changeProposals).set({ status: 'dry_run_failed' }).where(eq(changeProposals.id, proposal.id));
      }

      return result;
    });
  }
}
