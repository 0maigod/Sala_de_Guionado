import { db } from '../../../db';
import { changeProposals, proposalBatches, proposalOperations, showrunnerRuns, impactReports } from '../../../db/schema/impact';
import { ShowrunnerResult } from '../domain/ShowrunnerContracts';
import { randomUUID } from 'crypto';

export interface CompileProposalOperationsCommand {
  projectId: string;
  showrunnerRunId: string;
  baseRevisionId: string;
  changeRequestId: string;
  result: ShowrunnerResult;
  userId: string;
}

export class CompileProposalOperationsUseCase {
  async execute(command: CompileProposalOperationsCommand) {
    // Para el MVP, solo soportamos "rewrite scene"
    const rewriteChanges = command.result.proposedChanges.filter(c => c.action === 'rewrite scene');
    
    if (rewriteChanges.length === 0) {
      return null;
    }

    // Impact report is required for proposals in the schema
    const reportId = randomUUID();
    await db.insert(impactReports).values({
      id: reportId,
      changeRequestId: command.changeRequestId,
    });

    const proposalId = randomUUID();
    await db.insert(changeProposals).values({
      id: proposalId,
      reportId: reportId,
      showrunnerRunId: command.showrunnerRunId,
      proposalLineageId: randomUUID(),
      proposalNumber: 1,
      proposalVersion: 1,
      baseRevisionId: command.baseRevisionId,
      status: 'draft',
    });

    const batchId = randomUUID();
    await db.insert(proposalBatches).values({
      id: batchId,
      proposalId: proposalId,
      name: 'Showrunner Narrative Rewrite',
      sequence: 1,
    });

    for (const change of rewriteChanges) {
      await db.insert(proposalOperations).values({
        id: randomUUID(),
        batchId: batchId,
        operationType: 'rewrite_scene',
        targetEntityType: change.targetType, // e.g., 'scene'
        payload: {
          reference: change.targetReference,
          intention: change.intention,
          proposedContent: change.proposedContent || command.result.narrativeArtifact.content,
        },
        status: 'pending'
      });
    }

    return proposalId;
  }
}
