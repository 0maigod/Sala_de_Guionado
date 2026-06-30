import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';
import { SubmitChangeRequestUseCase } from '../modules/impact/application/SubmitChangeRequestUseCase';
import { ResolveDirectImpactUseCase } from '../modules/impact/application/ResolveDirectImpactUseCase';
import { GenerateImpactReportUseCase } from '../modules/impact/application/GenerateImpactReportUseCase';
import { GenerateProposalOperationsUseCase } from '../modules/impact/application/GenerateProposalOperationsUseCase';
import { EvaluateProposalQualityUseCase } from '../modules/impact/application/EvaluateProposalQualityUseCase';
import { MockAgentExecutor } from '../modules/ai/infrastructure/MockAgentExecutor';
import { ApplicationMultiAgentCoordinator } from '../modules/ai/application/ApplicationMultiAgentCoordinator';

describe('Phase 3B: Application Multi-Agent Coordinator', () => {
  let projectId: string;
  let baseRevisionId: string;

  beforeAll(async () => {
    // Wipe and seed
    await db.delete(schema.proposalEvaluationDimensions);
    await db.delete(schema.proposalEvaluations);
    await db.delete(schema.proposalOperationDecisions);
    await db.delete(schema.proposalOperations);
    await db.delete(schema.proposalBatches);
    await db.delete(schema.chatArtifacts);
    await db.delete(schema.changeProposals);
    await db.delete(schema.showrunnerRuns);
    await db.delete(schema.impactItems);
    await db.delete(schema.impactReports);
    await db.delete(schema.agentRuns);
    await db.delete(schema.changeRequests);
    await db.delete(schema.projectCounters);
    await db.delete(schema.characterFactVersions);
    await db.delete(schema.characterVersions);
    await db.delete(schema.characters);
    await db.delete(schema.sceneVersions);
    await db.delete(schema.scenes);
    await db.delete(schema.chatTurns);
    await db.delete(schema.chatMessages);
    await db.delete(schema.chatThreads);
    await db.delete(schema.showrunnerRuns);
    await db.delete(schema.auditEvents);
    await db.delete(schema.revisions);
    await db.delete(schema.projectMembers);
    await db.delete(schema.projects);

    await db.delete(schema.users);

    const [user] = await db.insert(schema.users).values({
      id: '00000000-0000-0000-0000-000000000000',
      email: 'test@example.com',
      passwordHash: 'hash',
      role: 'guionista',
      isActive: true
    }).returning();

    const [project] = await db.insert(schema.projects).values({ name: 'Coordinator Test' }).returning();
    projectId = project.id;

    const [rev] = await db.insert(schema.revisions).values({ 
      projectId: project.id, 
      revisionNumber: 1, 
      authorId: '00000000-0000-0000-0000-000000000000',
      reason: 'Initial setup'
    }).returning();
    
    await db.update(schema.projects).set({ currentRevisionId: rev.id }).where(eq(schema.projects.id, project.id));
    baseRevisionId = rev.id;
    
    await db.insert(schema.projectCounters).values({ projectId: project.id, counterType: 'change_request_number', nextValue: 1 });
  });

  beforeEach(() => {
    // Reset mocks
    MockAgentExecutor.simulateErrorOnNextCall = false;
    MockAgentExecutor.simulateInvalidJsonOnNextCall = false;
    MockAgentExecutor.overrideResponse = null;
    MockAgentExecutor.simulateDelayMs = 10;
  });

  it('1. Should run impact analysis and repair invalid JSON', async () => {
    const submit = new SubmitChangeRequestUseCase();
    const result = await submit.execute({ projectId, authorId: '00000000-0000-0000-0000-000000000000', intentText: 'Test JSON Repair' });
    const reqId = result.id;

    const resolveDirect = new ResolveDirectImpactUseCase();
    const reportRes = await resolveDirect.execute({ changeRequestId: reqId });
    const reportId = reportRes.id;

    MockAgentExecutor.simulateInvalidJsonOnNextCall = true;

    const generateReport = new GenerateImpactReportUseCase();
    await generateReport.execute({ reportId });

    const runs = await db.select().from(schema.agentRuns).where(eq(schema.agentRuns.changeRequestId, reqId));
    expect(runs.length).toBe(3);
    const repairedRun = runs.find(r => r.attemptNumber === 2);
    expect(repairedRun).toBeDefined();
    expect(repairedRun!.fallbackUsed).toBe(false); 
  });

  it('2. Should use fallback model on second JSON failure', async () => {
    const submit = new SubmitChangeRequestUseCase();
    const result = await submit.execute({ projectId, authorId: '00000000-0000-0000-0000-000000000000', intentText: 'Test Fallback' });
    const reqId = result.id;

    const coordinator = new ApplicationMultiAgentCoordinator();
    
    MockAgentExecutor.simulateErrorOnNextCall = true;

    const res = await coordinator.runImpactAnalysis({
      projectId,
      changeRequestId: reqId,
      baseRevisionId,
      narrativeContext: 'Test fallback context',
      intentText: 'Test fallback intent'
    });

    expect(res.consolidatedItems.length).toBeGreaterThan(0);

    const runs = await db.select().from(schema.agentRuns).where(eq(schema.agentRuns.contextHash, res.contextHash));
    const fallbackRun = runs.find(r => r.fallbackUsed === true);
    expect(fallbackRun).toBeDefined();
  });

  it('3. Should generate proposal and evaluate without modifying canon', async () => {
    const submit = new SubmitChangeRequestUseCase();
    const result = await submit.execute({ projectId, authorId: '00000000-0000-0000-0000-000000000000', intentText: 'Test Eval' });
    const reqId = result.id;

    const resolveDirect = new ResolveDirectImpactUseCase();
    const reportRes = await resolveDirect.execute({ changeRequestId: reqId });
    const reportId = reportRes.id;

    const generateProposal = new GenerateProposalOperationsUseCase();
    const propRes = await generateProposal.execute({ reportId });
    const proposalId = propRes.id;

    const evaluate = new EvaluateProposalQualityUseCase();
    const evalRes = await evaluate.execute({ proposalId });

    expect(evalRes.evaluationId).toBeDefined();
    expect(evalRes.dimensions).toBeDefined();
    expect(evalRes.dimensions.canon_alignment.rating).toBe(5);

    const evals = await db.select().from(schema.proposalEvaluations).where(eq(schema.proposalEvaluations.proposalId, proposalId));
    expect(evals.length).toBe(1);

    const project = await db.select().from(schema.projects).where(eq(schema.projects.id, projectId));
    expect(project[0].currentRevisionId).toBe(baseRevisionId); 
  });
});
