import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';
import { RunShowrunnerUseCase, GovernancePipelineError } from '../modules/ai/application/RunShowrunnerUseCase';
import { CreateProjectUseCase } from '../modules/core/application/CreateProjectUseCase';
import { MockAgentExecutor } from '../modules/ai/infrastructure/MockAgentExecutor';

describe('RunShowrunnerUseCase & Persistence', () => {
  let projectId: string;
  let authorId: string;
  let reqId: string;
  let reportId: string;

  beforeAll(async () => {
    const [u] = await db.insert(schema.users).values({ email: `sr_${Date.now()}@test.com` }).returning();
    authorId = u.id;

    const createProject = new CreateProjectUseCase();
    const res = await createProject.execute({ name: 'SR Test', authorId });
    projectId = res.project.id;

    const [cr] = await db.insert(schema.changeRequests).values({
      projectId, authorId, baseRevisionId: res.project.id, intentText: 'Test SR'
    }).returning();
    reqId = cr.id;

    const [rep] = await db.insert(schema.impactReports).values({
      changeRequestId: reqId
    }).returning();
    reportId = rep.id;
  });

  afterAll(() => {
    MockAgentExecutor.overrideResponse = null;
    MockAgentExecutor.simulateInvalidJsonOnNextCall = false;
  });

  it('1. Should fail with GovernancePipelineError if FKs are invalid', async () => {
    const uc = new RunShowrunnerUseCase();
    try {
      await uc.execute({
        changeRequestId: '00000000-0000-0000-0000-000000000001', // Fake
        reportId,
        narrativeContext: 'Test',
        consolidated: { items: [] }
      });
      expect.fail('Should have failed');
    } catch (err: any) {
      expect(err).toBeInstanceOf(GovernancePipelineError);
      expect(err.message).toBe('Change request not found');
    }
  });

  it('2. Should fail if narrativeArtifact is an empty string (Zod validation)', async () => {
    MockAgentExecutor.overrideResponse = {
      editorialDecision: 'Approved',
      dispositions: [],
      proposedChanges: [],
      narrativeArtifact: "" // Invalid according to Zod
    };

    const uc = new RunShowrunnerUseCase();
    try {
      await uc.execute({
        changeRequestId: reqId,
        reportId,
        narrativeContext: 'Test',
        consolidated: { items: [] }
      });
      expect.fail('Should have failed validation');
    } catch (err: any) {
      expect(err).toBeInstanceOf(GovernancePipelineError);
      expect(err.message).toContain('VONCLO Output Validation Failed');
      expect(err.message).toContain('expected record, received string');
    }
  });

  it('3. Should succeed and persist correctly with full mocked NarrativeArtifactDraft', async () => {
    MockAgentExecutor.overrideResponse = null; // Use default from MockAgentExecutor which has valid artifact

    const uc = new RunShowrunnerUseCase();
    const { showrunnerRunId, result } = await uc.execute({
      changeRequestId: reqId,
      reportId,
      narrativeContext: 'Test',
      consolidated: { items: [] }
    });

    expect(showrunnerRunId).toBeDefined();
    expect(result.narrativeArtifact).toBeDefined();
    expect(result.narrativeArtifact?.draftId).toBe('draft-mock-123');

    // Verify DB insertion
    const [run] = await db.select().from(schema.showrunnerRuns).where(eq(schema.showrunnerRuns.id, showrunnerRunId));
    expect(run).toBeDefined();
    expect(run.narrativeArtifactJson).toEqual(result.narrativeArtifact);
    
    // Verify rawOutput stringified
    expect(typeof run.rawOutput).toBe('string');
    expect(run.rawOutput).toContain('draft-mock-123');
  });

  it('4. Should fallback safely if narrativeArtifact is explicitly null/undefined but allowed by schema', async () => {
    MockAgentExecutor.overrideResponse = {
      editorialDecision: 'Approved',
      dispositions: [],
      proposedChanges: [],
      // missing narrativeArtifact
    };

    const uc = new RunShowrunnerUseCase();
    const { showrunnerRunId } = await uc.execute({
      changeRequestId: reqId,
      reportId,
      narrativeContext: 'Test',
      consolidated: { items: [] }
    });

    const [run] = await db.select().from(schema.showrunnerRuns).where(eq(schema.showrunnerRuns.id, showrunnerRunId));
    expect(run.narrativeArtifactJson).toBeNull(); // Should be inserted as null
  });
});
