import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';
import { ProcessChatTurnUseCase } from '../modules/chat/application/ProcessChatTurnUseCase';

describe('Chat E2E Tests', () => {
  let projectId: string;
  let userId = '00000000-0000-0000-0000-000000000000';

  beforeAll(async () => {
    const [project] = await db.insert(schema.projects).values({ name: 'Chat Test Project' }).returning();
    projectId = project.id;
    
    try {
      await db.insert(schema.users).values({ id: userId, email: 'testchat@test.com', passwordHash: 'hash', role: 'guionista', isActive: true });
    } catch (e) {}

    await db.insert(schema.projectMembers).values({ projectId, userId, role: 'owner' });
  });

  it('Should reject non-members', async () => {
    const useCase = new ProcessChatTurnUseCase();
    const stream = useCase.executeStream({
      projectId,
      userId: '11111111-1111-1111-1111-111111111111',
      content: 'Hello',
      clientMessageId: 'msg-1',
      idempotencyKey: 'idk-1'
    });

    try {
      for await (const _ of stream) {}
      expect.fail('Should have thrown error');
    } catch (err: any) {
      expect(err.message).toBe('User is not a member of this project');
    }
  });

  it('Should classify as conversation by default for greetings', async () => {
    const useCase = new ProcessChatTurnUseCase();
    const stream = useCase.executeStream({
      projectId,
      userId,
      content: 'Hola',
      clientMessageId: 'msg-hola',
      idempotencyKey: 'idk-hola'
    });

    const events = [];
    for await (const event of stream) {
      events.push(event);
    }

    expect(events.some((e: any) => e.type === 'agent.started' && e.profile === 'ConversationalAgent')).toBe(true);
  });

  it('Should handle idempotency correctly', async () => {
    const useCase = new ProcessChatTurnUseCase();
    const stream1 = useCase.executeStream({ projectId, userId, content: 'Test idemp', clientMessageId: 'msg-idemp', idempotencyKey: 'idk-idemp' });
    for await (const _ of stream1) {}

    const messages = await db.select().from(schema.chatMessages).where(eq(schema.chatMessages.clientMessageId, 'msg-idemp'));
    const threadId = messages[0].threadId;

    const stream2 = useCase.executeStream({ projectId, userId, content: 'Test idemp', clientMessageId: 'msg-idemp', threadId, idempotencyKey: 'idk-idemp' });
    const events = [];
    for await (const e of stream2) {
      events.push(e);
    }
    expect(events.length).toBe(0); 
  });

  it('Should cancel turn if AbortSignal is aborted', async () => {
    const controller = new AbortController();
    const useCase = new ProcessChatTurnUseCase();
    const stream = useCase.executeStream({
      projectId,
      userId,
      content: 'explica el canon completo',
      clientMessageId: `msg-abort-${Date.now()}`,
      idempotencyKey: `idk-abort-${Date.now()}`,
      signal: controller.signal
    });

    const events = [];
    for await (const e of stream) {
      events.push(e);
      if ((e as any).type === 'turn.started') {
        controller.abort();
      }
    }

    const cancelledEvent = events.find((e: any) => e.type === 'turn.cancelled');
    expect(cancelledEvent).toBeDefined();
  });

  it('Should execute analyze-impact flow without modifying canon', async () => {
    // We check that no change proposals were created
    const proposalsBefore = await db.select().from(schema.changeProposals);

    const useCase = new ProcessChatTurnUseCase();
    const stream = useCase.executeStream({
      projectId,
      userId,
      content: 'analiza el impacto de matar al protagonista',
      clientMessageId: `msg-impact-${Date.now()}`,
      idempotencyKey: `idk-impact-${Date.now()}`
    });

    const events = [];
    for await (const e of stream) {
      events.push(e);
    }

    const artifactEvent = events.find((e: any) => e.type === 'artifact.created' && e.artifactType === 'impact_report');
    expect(artifactEvent).toBeDefined();

    const reportId = (artifactEvent as any).artifactId;
    const [report] = await db.select().from(schema.impactReports).where(eq(schema.impactReports.id, reportId));
    expect(report).toBeDefined();

    const [cr] = await db.select().from(schema.changeRequests).where(eq(schema.changeRequests.id, report.changeRequestId));
    expect(cr).toBeDefined();

    const proposalsAfter = await db.select().from(schema.changeProposals);
    expect(proposalsAfter.length).toBe(proposalsBefore.length);
  });

  it('Should execute full request-change flow correctly', async () => {
    const useCase = new ProcessChatTurnUseCase();
    const stream = useCase.executeStream({
      projectId,
      userId,
      content: 'propongo cambiar el arma homicida',
      clientMessageId: `msg-reqchange-${Date.now()}`,
      idempotencyKey: `idk-reqchange-${Date.now()}`,
      explicitIntent: 'request-change'
    });

    const events = [];
    for await (const e of stream) {
      events.push(e);
    }

    const artifactEvents = events.filter((e: any) => e.type === 'artifact.created');
    expect(artifactEvents.length).toBe(2);
    
    const impactReportEvent = artifactEvents.find((e: any) => e.artifactType === 'impact_report');
    const changeProposalEvent = artifactEvents.find((e: any) => e.artifactType === 'change_proposal');

    expect(impactReportEvent).toBeDefined();
    expect(changeProposalEvent).toBeDefined();

    // Verify DB
    const [cr] = await db.select().from(schema.changeRequests).where(eq(schema.changeRequests.id, (impactReportEvent as any).artifactId)).execute().catch(() => [null]);
    // Note: impactReportEvent.artifactId is the report ID, let's fetch the report to get CR
    const [report] = await db.select().from(schema.impactReports).where(eq(schema.impactReports.id, (impactReportEvent as any).artifactId));
    expect(report).toBeDefined();

    const [realCr] = await db.select().from(schema.changeRequests).where(eq(schema.changeRequests.id, report.changeRequestId));
    const [proposal] = await db.select().from(schema.changeProposals).where(eq(schema.changeProposals.id, (changeProposalEvent as any).artifactId));
    expect(proposal).toBeDefined();
  });
});
