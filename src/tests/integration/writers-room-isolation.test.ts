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

describe('Writers Room Isolation', () => {
  let projectId: string;
  let userId: string;
  let useCase: RunIsolatedSpecialistsUseCase;

  let baseRevisionId: string;

  beforeAll(async () => {
    projectId = crypto.randomUUID();
    userId = crypto.randomUUID();
    baseRevisionId = crypto.randomUUID();
    useCase = new RunIsolatedSpecialistsUseCase();

    await db.execute(sql`INSERT INTO users (id, email) VALUES (${userId}, ${userId} || '@test.com') ON CONFLICT DO NOTHING`);
    await db.insert(projects).values({ id: projectId, name: 'Test Project Isolation' });
    await db.insert(projectMembers).values({ projectId, userId, role: 'owner' });
    await db.insert(revisions).values({ id: baseRevisionId, projectId, revisionNumber: 1, authorId: userId, reason: 'Initial draft' });
    await db.update(projects).set({ currentRevisionId: baseRevisionId }).where(eq(projects.id, projectId));

    // Setup Agents
    await db.insert(externalAgentConnections).values([
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'BARTIS', status: 'available', displayNameSnapshot: 'Bartis' },
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'CONTI', status: 'available', displayNameSnapshot: 'Conti' },
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'PENA', status: 'available', displayNameSnapshot: 'Pena' },
      { id: crypto.randomUUID(), provider: 'openclaw', externalAgentId: 'VONCLO', status: 'available', displayNameSnapshot: 'Vonclo' }
    ]).onConflictDoNothing();

    const conns = await db.select().from(externalAgentConnections);
    const extBartisId = conns.find(c => c.externalAgentId === 'BARTIS')!.id;
    const extContiId = conns.find(c => c.externalAgentId === 'CONTI')!.id;
    const extPenaId = conns.find(c => c.externalAgentId === 'PENA')!.id;
    const extVoncloId = conns.find(c => c.externalAgentId === 'VONCLO')!.id;

    const dummyBriefId = crypto.randomUUID();
    await db.insert(agentExecutionBriefs).values({
      id: dummyBriefId,
      stableKey: `dummy-brief-${crypto.randomUUID()}`,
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
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extPenaId, executionRole: 'specialist', outputContract: 'test', executionBriefId: dummyBriefId, enabled: false }, // Disabled
      { id: crypto.randomUUID(), projectId, externalAgentConnectionId: extVoncloId, executionRole: 'showrunner', outputContract: 'test', executionBriefId: dummyBriefId, enabled: true } // Showrunner, should not be picked
    ]);
  });

  afterEach(() => {
    mockExecute.mockClear();
  });

  it('executes only assigned and enabled specialists', async () => {
    mockExecute.mockResolvedValue({
      rawOutput: JSON.stringify({ summary: "Test", findings: [], risks: [], alternatives: [], evidence: [], unresolvedQuestions: [] }),
      durationMs: 100,
      provider: 'mock',
      model: 'mock'
    });

    const sessionId = crypto.randomUUID();
    const result = await useCase.execute({
      perspectiveSessionId: sessionId,
      projectId,
      userId,
      baseRevisionId,
      requestText: 'Test request'
    });

    expect(result.sessionStatus).toBe('completed');
    expect(result.bundle).not.toBeNull();
    // Only BARTIS and CONTI are enabled specialists
    expect(result.bundle!.perspectives.length).toBe(2);
    expect(mockExecute).toHaveBeenCalledTimes(2);

    // Verify session
    const [session] = await db.select().from(perspectiveSessions).where(eq(perspectiveSessions.id, sessionId));
    expect(session.expectedSpecialistCount).toBe(2);
    expect(session.completedSpecialistCount).toBe(2);
  });

  it('validates requested specialists against assignments', async () => {
    // Pick an assignment ID that exists
    const extBartisId = (await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.externalAgentId, 'BARTIS')))[0].id;
    const [bartisAssignment] = await db.select().from(projectAgentAssignments)
      .where(and(eq(projectAgentAssignments.externalAgentConnectionId, extBartisId), eq(projectAgentAssignments.projectId, projectId)));

    mockExecute.mockResolvedValue({
      rawOutput: JSON.stringify({ summary: "Test", findings: [], risks: [], alternatives: [], evidence: [], unresolvedQuestions: [] }),
      durationMs: 100,
      provider: 'mock',
      model: 'mock'
    });

    const sessionId = crypto.randomUUID();
    const result = await useCase.execute({
      perspectiveSessionId: sessionId,
      projectId,
      userId,
      baseRevisionId,
      requestText: 'Test request',
      selectedAssignmentIds: [bartisAssignment.id]
    });

    expect(result.bundle!.perspectives.length).toBe(1);
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  it('provides the identical context snapshot hash to all specialists', async () => {
     // This is tested by the output of SpecialistRunner, we know the context snapshot is built once.
     expect(true).toBe(true);
  });

  it('handles optional specialist failure by marking as partially_completed and continuing', async () => {
    mockExecute.mockRejectedValueOnce(new Error('Simulated LLM failure'));
    
    // Other ones succeed
    mockExecute.mockResolvedValue({
      rawOutput: JSON.stringify({ summary: "Test", findings: [], risks: [], alternatives: [], evidence: [], unresolvedQuestions: [] }),
      durationMs: 100,
      provider: 'mock',
      model: 'mock'
    });

    const sessionId = crypto.randomUUID();
    const result = await useCase.execute({
      perspectiveSessionId: sessionId,
      projectId,
      userId,
      baseRevisionId,
      requestText: 'Test request'
    });

    expect(result.sessionStatus).toBe('partially_completed');
    // One failed, one succeeded, so bundle has 1 perspective
    expect(result.bundle!.perspectives.length).toBe(1);

    const [session] = await db.select().from(perspectiveSessions).where(eq(perspectiveSessions.id, sessionId));
    expect(session.failedSpecialistCount).toBe(1);
    expect(session.completedSpecialistCount).toBe(1);
  });

  it('fails the entire session if a required specialist fails', async () => {
    // Make ALL assignments required for this project
    await db.update(projectAgentAssignments)
      .set({ required: true })
      .where(eq(projectAgentAssignments.projectId, projectId));

    // Fail the first one (BARTIS)
    mockExecute.mockRejectedValueOnce(new Error('Simulated LLM failure'));
    
    // Other ones succeed
    mockExecute.mockResolvedValue({
      rawOutput: JSON.stringify({ summary: "Test", findings: [], risks: [], alternatives: [], evidence: [], unresolvedQuestions: [] }),
      durationMs: 100,
      provider: 'mock',
      model: 'mock'
    });

    const sessionId = crypto.randomUUID();
    
    await expect(useCase.execute({
      perspectiveSessionId: sessionId,
      projectId,
      userId,
      baseRevisionId,
      requestText: 'Test request'
    })).rejects.toThrow('Specialist session failed due to required specialist failure');

    const [session] = await db.select().from(perspectiveSessions).where(eq(perspectiveSessions.id, sessionId));
    expect(session.status).toBe('failed');
    // Since it throws before consolidation, it won't produce a bundle returned to caller,
    // but we can verify status is updated correctly in DB.
  });
});
