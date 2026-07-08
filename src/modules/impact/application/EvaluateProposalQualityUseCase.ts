import { db } from '@/db';
import { changeProposals, impactReports, changeRequests, proposalEvaluations, proposalEvaluationDimensions, agentRuns } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createAgentExecutor } from '../../ai/infrastructure/createAgentExecutor';

export class EvaluateProposalQualityUseCase {
  async execute(params: { proposalId: string }) {
    return await db.transaction(async (tx) => {
      const [proposal] = await tx.select().from(changeProposals).where(eq(changeProposals.id, params.proposalId));
      if (!proposal) throw new Error('Proposal not found');

      const [report] = await tx.select().from(impactReports).where(eq(impactReports.id, proposal.reportId));
      const [req] = await tx.select().from(changeRequests).where(eq(changeRequests.id, report.changeRequestId));

      // This is an isolated evaluation execution, we use the executor directly or coordinator 
      // For simplicity, we use the executor. In a full system this could also go through coordinator if multiple evaluators.
      const ai = createAgentExecutor();

      const prompt = `Evalúa la calidad narrativa de esta propuesta de cambio. Responde con un JSON evaluando las dimensiones 'canon_alignment' y 'continuity'. Cada una con 'rating' (1-5) y 'reasoning'.`;
      
      const result = await ai.executeTask({
        projectId: req.projectId,
        changeRequestId: req.id,
        taskType: 'proposal_evaluation',
        profile: 'CanonEvaluator',
        modelProfile: 'primary_analysis',
        baseRevisionId: proposal.baseRevisionId,
        systemPrompt: prompt,
        userPrompt: `Propuesta #${proposal.proposalNumber}. Intención: ${req.intentText}`,
        schemaVersion: '1.0',
        jsonSchema: { 
          type: 'object', 
          properties: { 
            canon_alignment: { type: 'object', properties: { rating: { type: 'integer' }, reasoning: { type: 'string' } } },
            continuity: { type: 'object', properties: { rating: { type: 'integer' }, reasoning: { type: 'string' } } },
          }
        },
        timeoutMs: 60000
      });

      if (result.validationStatus === 'success' && result.normalizedResponse) {
        const [run] = await tx.insert(agentRuns).values({
          projectId: req.projectId,
          changeRequestId: req.id,
          taskType: 'proposal_evaluation',
          profile: 'CanonEvaluator',
          orchestrator: 'AgentExecutor',
          provider: result.provider,
          model: result.model,
          promptVersion: '1.0',
          schemaVersion: '1.0',
          baseRevisionId: proposal.baseRevisionId,
          executionBriefId: '00000000-0000-0000-0000-000000000000',
          executionBriefVersion: 1,
          executionBriefHash: 'dummy',
          executionBriefSnapshotJson: {},
          inputSnapshotHash: 'dummy',
          requestPayload: { input: prompt },
          rawResponse: result.rawResponse,
          normalizedResponse: result.normalizedResponse,
          validationStatus: result.validationStatus,
          durationMs: result.durationMs,
        }).returning();

        // Insert Evaluation
        const [evaluation] = await tx.insert(proposalEvaluations).values({
          proposalId: proposal.id,
          evaluatorProfile: 'CanonEvaluator',
          agentRunId: run.id,
          rubricVersion: '1.0',
          baseRevisionId: proposal.baseRevisionId,
          status: 'completed'
        }).returning();

        const dims = result.normalizedResponse;
        if (dims.canon_alignment) {
          await tx.insert(proposalEvaluationDimensions).values({
            evaluationId: evaluation.id,
            dimension: 'canon_alignment',
            rating: dims.canon_alignment.rating,
            reasoning: dims.canon_alignment.reasoning
          });
        }
        if (dims.continuity) {
          await tx.insert(proposalEvaluationDimensions).values({
            evaluationId: evaluation.id,
            dimension: 'continuity',
            rating: dims.continuity.rating,
            reasoning: dims.continuity.reasoning
          });
        }

        return { evaluationId: evaluation.id, dimensions: dims };
      }

      throw new Error('Evaluation failed');
    });
  }
}
