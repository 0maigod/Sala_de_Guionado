import { describe, it, expect, beforeAll, vi, afterEach } from 'vitest';
import { db } from '@/db';
import { projectMembers, projects, revisions } from '@/db/schema/core';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs, perspectiveSessions } from '@/db/schema/agents';
import { RunIsolatedSpecialistsUseCase } from '@/modules/ai/application/RunIsolatedSpecialistsUseCase';
import crypto from 'crypto';
import { eq, and, sql } from 'drizzle-orm';
import * as executorModule from '@/modules/ai/infrastructure/createOpenClawExecutor';

// Mock openclaw executor
const mockExecute = vi.fn();
vi.spyOn(executorModule, 'createOpenClawExecutor').mockReturnValue({
  execute: mockExecute
} as any);

describe('Global Concurrency AI_MAX_CONCURRENCY', () => {
  let projectId: string;
  let userId: string;
  let baseRevisionId: string;
  let useCase: RunIsolatedSpecialistsUseCase;

  beforeAll(async () => {
    projectId = crypto.randomUUID();
    userId = crypto.randomUUID();
    baseRevisionId = crypto.randomUUID();
    useCase = new RunIsolatedSpecialistsUseCase();

    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, ${userId} || '@test.com') ON CONFLICT DO NOTHING`);
    await db.insert(projects).values({ id: projectId, name: 'Test Global Concurrency' });
    await db.insert(projectMembers).values({ projectId, userId, role: 'owner' });
    await db.insert(revisions).values({ id: baseRevisionId, projectId, revisionNumber: 1, authorId: userId, reason: 'Initial draft' });
    await db.update(projects).set({ currentRevisionId: baseRevisionId }).where(eq(projects.id, projectId));

    // Setup Agents
    await db.insert(externalAgentConnections).values([
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'BARTIS_GLOBAL', status: 'available', displayNameSnapshot: 'Bartis' },
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'CONTI_GLOBAL', status: 'available', displayNameSnapshot: 'Conti' },
    ]).onConflictDoNothing();

    const conns = await db.select().from(externalAgentConnections);
    const extBartisId = conns.find(c => c.externalAgentId === 'BARTIS_GLOBAL')!.id;
    const extContiId = conns.find(c => c.externalAgentId === 'CONTI_GLOBAL')!.id;

    const dummyBriefId = crypto.randomUUID();
    await db.insert(agentExecutionBriefs).values({
      id: dummyBriefId,
      stableKey: `dummy-brief-global-${crypto.randomUUID()}`,
      version: 1,
      externalAgentConnectionId: extBartisId,
      roleSummary: 'Test role',
      responsibilitiesJson: [],
      prohibitionsJson: [],
      outputContract: 'test-contract',
      outputContractVersion: '1.0',
      createdBy: userId
    });

    await db.insert(projectAgentAssignments).values([
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extBartisId, executionRole: 'specialist', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true },
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extContiId, executionRole: 'specialist', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true },
    ]);
  });

  afterEach(() => {
    mockExecute.mockClear();
  });

  it('respects global concurrency limit across multiple simultaneous workflows', async () => {
    let activeExecutions = 0;
    let maxObservedConcurrency = 0;

    // Simulate an execution that takes 50ms so we can observe overlap
    mockExecute.mockImplementation(async () => {
      activeExecutions++;
      if (activeExecutions > maxObservedConcurrency) {
        maxObservedConcurrency = activeExecutions;
      }
      await new Promise(resolve => setTimeout(resolve, 50));
      activeExecutions--;
      return {
        rawOutput: JSON.stringify({ summary: "Test", findings: [], risks: [], alternatives: [], evidence: [], unresolvedQuestions: [] }),
        durationMs: 50,
        provider: 'mock',
        model: 'mock'
      };
    });

    const sessionIdA = crypto.randomUUID();
    const sessionIdB = crypto.randomUUID();

    // Start both workflows simultaneously
    // Each workflow uses the same project and has 2 assignments, so 4 tasks total.
    const promiseA = useCase.execute({
      perspectiveSessionId: sessionIdA,
      projectId,
      userId,
      baseRevisionId,
      requestText: 'Workflow A'
    });

    const promiseB = useCase.execute({
      perspectiveSessionId: sessionIdB,
      projectId,
      userId,
      baseRevisionId,
      requestText: 'Workflow B'
    });

    await Promise.allSettled([promiseA, promiseB]);

    // Our env AI_MAX_CONCURRENCY might be default 1 if not set in vitest config
    // Actually, we expect the Queue limit to be 1 since we run the test without setting it explicitly to >1.
    // So maxObservedConcurrency should be exactly 1 despite 4 concurrent tasks.
    expect(maxObservedConcurrency).toBe(1);
    expect(mockExecute).toHaveBeenCalledTimes(4);
  });
});
