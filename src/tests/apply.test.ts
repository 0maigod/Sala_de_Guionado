import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc } from 'drizzle-orm';

import { CompileProposalOperationsUseCase } from '../modules/impact/application/CompileProposalOperationsUseCase';
import { DryRunProposalUseCase } from '../modules/impact/application/DryRunProposalUseCase';
import { ApproveProposalForApplicationUseCase } from '../modules/impact/application/ApproveProposalForApplicationUseCase';
import { ApplyProposalUseCase } from '../modules/impact/application/ApplyProposalUseCase';
import { MockAgentExecutor } from '../modules/ai/infrastructure/MockAgentExecutor';
import { CreateProjectUseCase } from '../modules/core/application/CreateProjectUseCase';

describe('Full Proposal Application Cycle (DryRun -> Approve -> Apply)', () => {
  let projectId: string;
  let authorId: string;
  let reqId: string;
  let reportId: string;
  let sceneId: string;
  let initialRevisionId: string;
  let proposalId: string;

  beforeAll(async () => {
    // 1. Setup minimal seed
    const [u] = await db.insert(schema.users).values({ email: `apply_${Date.now()}@test.com` }).returning();
    authorId = u.id;

    const createProject = new CreateProjectUseCase();
    const res = await createProject.execute({ name: 'Apply Test', authorId });
    projectId = res.project.id;
    initialRevisionId = res.project.currentRevisionId!;

    // Create ESC-003 in this project
    const [scene] = await db.insert(schema.scenes).values({
      projectId,
      sceneCode: 'ESC-003'
    }).returning();
    sceneId = scene.id;

    await db.insert(schema.sceneVersions).values({
      sceneId: scene.id,
      revisionId: initialRevisionId,
      position: 1,
      heading: 'OLD HEADING',
      content: 'OLD CONTENT'
    });

    const [cr] = await db.insert(schema.changeRequests).values({
      projectId, authorId, baseRevisionId: initialRevisionId, intentText: 'Test Apply'
    }).returning();
    reqId = cr.id;

    const [rep] = await db.insert(schema.impactReports).values({
      changeRequestId: reqId
    }).returning();
    reportId = rep.id;
  });

  afterAll(() => {
    MockAgentExecutor.overrideResponse = null;
  });

  it('1. Compile Proposal operations mapping ESC-003 to real ID', async () => {
    const uc = new CompileProposalOperationsUseCase();
    
    // We mock the showrunner result just like MockAgentExecutor does
    const showrunnerResult = {
      editorialDecision: 'Ok',
      rationale: 'Looks good',
      dispositions: [],
      preservedTensions: [],
      humanQuestions: [],
      narrativeArtifact: { artifactType: 'draft', content: '' },
      proposedChanges: [{
        targetReference: 'ESC-003',
        targetType: 'scene',
        action: 'rewrite',
        intention: 'Rewrite intent',
        rationale: 'Rewrite rationale',
        proposedContent: { heading: 'NEW HEADING', body: 'NEW CONTENT' }
      }]
    };

    const [run] = await db.insert(schema.showrunnerRuns).values({
      projectId,
      changeRequestId: reqId,
      baseRevisionId: initialRevisionId,
      modelProfileId: 'mock',
      status: 'completed'
    }).returning();

    const proposal = await uc.execute({
      changeRequestId: reqId,
      reportId,
      showrunnerRunId: run.id,
      showrunnerResult
    });

    proposalId = proposal.id;
    expect(proposalId).toBeDefined();

    // Verify operations correctly mapped the targetEntityId
    const ops = await db.select().from(schema.proposalOperations).innerJoin(schema.proposalBatches, eq(schema.proposalOperations.batchId, schema.proposalBatches.id)).where(eq(schema.proposalBatches.proposalId, proposalId));
    
    expect(ops.length).toBe(1);
    expect(ops[0].proposal_operations.targetEntityId).toBe(sceneId);
    expect(ops[0].proposal_operations.expectedEntityVersionId).toBeDefined();

    // Mark as approved for dry run manually as human would
    await db.update(schema.changeProposals).set({ status: 'approved_for_dry_run' }).where(eq(schema.changeProposals.id, proposalId));
  });

  it('2. Run DryRun successfully', async () => {
    const uc = new DryRunProposalUseCase();
    const result = await uc.execute({ proposalId, userId: authorId });

    expect(result.status).toBe('passed');
    expect(result.validOperationCount).toBe(1);
    expect(result.conflicts).toHaveLength(0);

    // Verify canon intact
    const [currentProj] = await db.select().from(schema.projects).where(eq(schema.projects.id, projectId));
    expect(currentProj.currentRevisionId).toBe(initialRevisionId);
  });

  it('3. Approve for Application', async () => {
    const uc = new ApproveProposalForApplicationUseCase();
    const res = await uc.execute({ proposalId, userId: authorId, clientActionId: 'act-1' });
    expect(res.success).toBe(true);

    const [prop] = await db.select().from(schema.changeProposals).where(eq(schema.changeProposals.id, proposalId));
    expect(prop.status).toBe('approved_for_application');
  });

  it('4. Apply to Canon and verify new revision', async () => {
    const uc = new ApplyProposalUseCase();
    const res = await uc.execute({ proposalId, userId: authorId, clientActionId: 'act-2' });
    
    expect(res.success).toBe(true);
    expect(res.newRevisionId).toBeDefined();
    expect(res.newRevisionId).not.toBe(initialRevisionId);

    // Verify new version of scene exists
    const versions = await db.select().from(schema.sceneVersions).where(eq(schema.sceneVersions.sceneId, sceneId));
    
    expect(versions).toHaveLength(2); // The old one and the new one
    
    const newVersion = versions.find(v => v.revisionId === res.newRevisionId)!;
    const oldVersion = versions.find(v => v.revisionId === initialRevisionId)!;

    expect(newVersion).toBeDefined();
    expect(newVersion.heading).toBe('NEW HEADING');
    expect(newVersion.content).toBe('NEW CONTENT');

    // Verify previous version still intact
    expect(oldVersion).toBeDefined();
    expect(oldVersion.heading).toBe('OLD HEADING');
    expect(oldVersion.content).toBe('OLD CONTENT');

    // Verify project revision updated
    const [currentProj] = await db.select().from(schema.projects).where(eq(schema.projects.id, projectId));
    expect(currentProj.currentRevisionId).toBe(res.newRevisionId);

    // Verify status applied
    const [prop] = await db.select().from(schema.changeProposals).where(eq(schema.changeProposals.id, proposalId));
    expect(prop.status).toBe('applied');
  });
});
