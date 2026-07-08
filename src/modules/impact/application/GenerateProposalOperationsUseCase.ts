import { db } from '@/db';
import { changeRequests, impactReports, changeProposals, proposalBatches, proposalOperations, agentRuns } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createAgentExecutor } from '../../ai/infrastructure/createAgentExecutor';
import { BuildNarrativeContextUseCase } from './BuildNarrativeContextUseCase';

export class GenerateProposalOperationsUseCase {
  async execute(params: { reportId: string, orchestratorProfile?: string }) {
    return await db.transaction(async (tx) => {
      const [report] = await tx.select().from(impactReports).where(eq(impactReports.id, params.reportId));
      if (!report) throw new Error('Report not found');

      const [req] = await tx.select().from(changeRequests).where(eq(changeRequests.id, report.changeRequestId));
      
      const buildContext = new BuildNarrativeContextUseCase();
      const narrativeContext = await buildContext.execute({ changeRequestId: req.id });

      const ai = createAgentExecutor();
      const orchestratorName = process.env.AI_PROVIDER || 'mock';

      const prompt = `Actúa como Screenwriter. Dado el contexto narrativo y la intención de cambio, propone una serie de operaciones atómicas (JSON) para modificar el canon.`;
      const userPrompt = `Canon actual:\n${narrativeContext}\n\nIntención: ${req.intentText}`;

      const result = await ai.executeTask({
        projectId: req.projectId,
        changeRequestId: req.id,
        taskType: 'proposal_generation',
        profile: params.orchestratorProfile || 'Screenwriter',
        modelProfile: 'complex_generation',
        baseRevisionId: req.baseRevisionId,
        systemPrompt: prompt,
        userPrompt: userPrompt,
        schemaVersion: '1.0',
        jsonSchema: { 
          type: "object",
          properties: {
            narrativeImpactSummary: { type: "string" },
            operations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  operationType: { type: "string" },
                  targetEntityType: { type: "string" },
                  payload: { type: "object" },
                  reasoning: { type: "string" }
                }
              }
            }
          }
        },
        timeoutMs: 120000
      });

      const [run] = await tx.insert(agentRuns).values({
        projectId: req.projectId,
        changeRequestId: req.id,
        taskType: 'proposal_generation',
        profile: params.orchestratorProfile || 'Screenwriter',
        orchestrator: orchestratorName,
        provider: result.provider,
        model: result.model,
        modelProfile: 'complex_generation',
        promptVersion: '1.0',
        schemaVersion: '1.0',
        executionBriefId: '00000000-0000-0000-0000-000000000000',
        executionBriefVersion: 1,
        executionBriefHash: 'dummy',
        executionBriefSnapshotJson: {},
        inputSnapshotHash: 'dummy',
        baseRevisionId: req.baseRevisionId,
        requestPayload: { prompt, userPrompt },
        rawResponse: result.rawResponse,
        normalizedResponse: result.normalizedResponse,
        validationStatus: result.validationStatus,
        durationMs: result.durationMs,
        errorCode: result.errorCode,
      }).returning();

      if (result.validationStatus !== 'success' || !result.normalizedResponse) {
        throw new Error(`AI Proposal Generation Failed: ${result.errorCode}`);
      }

      const proposalData = result.normalizedResponse;
      
      const [proposal] = await tx.insert(changeProposals).values({
        reportId: report.id,
        proposalLineageId: req.id, 
        proposalNumber: 1,
        proposalVersion: 1,
        baseRevisionId: req.baseRevisionId,
        status: 'draft'
      }).returning();

      const [batch] = await tx.insert(proposalBatches).values({
        proposalId: proposal.id,
        name: 'AI Generated Batch 1',
        sequence: 1
      }).returning();

      for (const op of proposalData.operations) {
        await tx.insert(proposalOperations).values({
          batchId: batch.id,
          operationType: op.operationType,
          targetEntityId: op.targetEntityId, 
          targetEntityType: op.targetEntityType,
          payload: op.payload,
          status: 'pending'
        });
      }

      await tx.update(changeRequests).set({ status: 'proposed' }).where(eq(changeRequests.id, req.id));

      return proposal;
    });
  }
}
