import { db } from '@/db';
import { changeRequests, impactReports, impactItems } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ApplicationMultiAgentCoordinator } from '../../ai/application/ApplicationMultiAgentCoordinator';
import { BuildNarrativeContextUseCase } from './BuildNarrativeContextUseCase';

export class GenerateImpactReportUseCase {
  async execute(params: { reportId: string }) {
    return await db.transaction(async (tx) => {
      const [report] = await tx.select().from(impactReports).where(eq(impactReports.id, params.reportId));
      if (!report) throw new Error('Report not found');

      const [req] = await tx.select().from(changeRequests).where(eq(changeRequests.id, report.changeRequestId));
      
      const buildContext = new BuildNarrativeContextUseCase();
      const narrativeContext = await buildContext.execute({ changeRequestId: req.id });

      const coordinator = new ApplicationMultiAgentCoordinator();
      const result = await coordinator.runImpactAnalysis({
        projectId: req.projectId,
        changeRequestId: req.id,
        baseRevisionId: req.baseRevisionId,
        narrativeContext,
        intentText: req.intentText,
      });

      // Insert aggregated items
      for (const item of result.consolidatedItems) {
        await tx.insert(impactItems).values({
          reportId: report.id,
          agentRunId: item.agentRunId,
          impactType: 'semantic_narrative_impact',
          severity: item.profile === 'ContinuityAnalyst' ? 'high' : 'medium',
          evidence: item.evidence || 'Detected by AI',
          provenance: 'ai',
          status: 'identified'
        });
      }

      return { report, rawPerspectives: result.rawPerspectives };
    });
  }
}
