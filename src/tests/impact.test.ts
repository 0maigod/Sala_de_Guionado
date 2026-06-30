import { describe, it, expect, beforeAll } from 'vitest';
import { SubmitChangeRequestUseCase } from '../modules/impact/application/SubmitChangeRequestUseCase';
import { ResolveDirectImpactUseCase } from '../modules/impact/application/ResolveDirectImpactUseCase';
import { GenerateImpactReportUseCase } from '../modules/impact/application/GenerateImpactReportUseCase';
import { GenerateProposalOperationsUseCase } from '../modules/impact/application/GenerateProposalOperationsUseCase';
import { DecideProposalOperationUseCase } from '../modules/impact/application/DecideProposalOperationUseCase';

import { ApproveProposalForDryRunUseCase } from '../modules/impact/application/ApproveProposalForDryRunUseCase';
import { CreateProjectUseCase } from '../modules/core/application/CreateProjectUseCase';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';

describe('Phase 3A: Impact Engine & Mock Integration', () => {
  let projectId: string;
  let authorId: string;
  let reqId: string;
  let reportId: string;
  let proposalId: string;
  let operationId: string;

  beforeAll(async () => {
    // We assume test DB is clean or we create fresh entities
    const [u] = await db.insert(schema.users).values({ email: `impact_${Date.now()}@test.com` }).returning();
    authorId = u.id;

    const createProject = new CreateProjectUseCase();
    const res = await createProject.execute({ name: 'Impact Test', authorId });
    projectId = res.project.id;
  });

  it('1. SubmitChangeRequestUseCase', async () => {
    const uc = new SubmitChangeRequestUseCase();
    const req = await uc.execute({ projectId, authorId, intentText: 'Delete Scene 1' });
    expect(req.id).toBeDefined();
    expect(req.status).toBe('pending');
    reqId = req.id;
  });

  it('2. ResolveDirectImpactUseCase', async () => {
    const uc = new ResolveDirectImpactUseCase();
    const rep = await uc.execute({ changeRequestId: reqId });
    expect(rep.id).toBeDefined();
    reportId = rep.id;
  });

  it('3. GenerateImpactReportUseCase (Mock)', async () => {
    // Ensures fallback to mock if AI_PROVIDER is not ollama
    const uc = new GenerateImpactReportUseCase();
    const { report: rep } = await uc.execute({ reportId });
    expect(rep.id).toBe(reportId);
    
    // Check AgentRun
    const runs = await db.select().from(schema.agentRuns).where(eq(schema.agentRuns.changeRequestId, reqId));
    expect(runs.length).toBeGreaterThan(0);
    expect(runs[0].validationStatus).toBe('success');
  });

  it('4. GenerateProposalOperationsUseCase (Mock)', async () => {
    const uc = new GenerateProposalOperationsUseCase();
    const prop = await uc.execute({ reportId });
    expect(prop.id).toBeDefined();
    proposalId = prop.id;

    // Check operations
    const ops = await db.select().from(schema.proposalOperations).where(eq(schema.proposalOperations.batchId, (await db.select().from(schema.proposalBatches).where(eq(schema.proposalBatches.proposalId, proposalId)))[0].id));
    expect(ops.length).toBeGreaterThan(0);
    expect(ops[0].status).toBe('pending');
    operationId = ops[0].id;
  });

  it('5. DecideProposalOperationUseCase', async () => {
    const uc = new DecideProposalOperationUseCase();
    await uc.execute({ operationId, userId: authorId, decision: 'approved' });

    const [op] = await db.select().from(schema.proposalOperations).where(eq(schema.proposalOperations.id, operationId));
    expect(op.status).toBe('approved');
  });


});
