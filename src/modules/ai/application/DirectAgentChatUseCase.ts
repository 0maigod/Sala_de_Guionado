import { db } from '@/db';
import { projectAgentAssignments, externalAgentConnections } from '@/db/schema/agents';
import { chatThreads, chatMessages } from '@/db/schema/chat';
import { eq } from 'drizzle-orm';
import { OpenClawAgentExecutor } from '../infrastructure/OpenClawAgentExecutor';
import { randomUUID } from 'crypto';

export class DirectAgentChatUseCase {
  async execute(params: { projectId: string; assignmentId: string; input: string; threadId?: string; userId?: string }) {
    const [assignment] = await db.select().from(projectAgentAssignments).where(eq(projectAgentAssignments.id, params.assignmentId));
    if (!assignment || assignment.projectId !== params.projectId) {
      throw new Error('Assignment not found or invalid');
    }

    const [conn] = await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.id, assignment.externalAgentConnectionId));
    if (!conn) throw new Error('Connection not found');

    if (conn.status === 'unavailable') {
      throw new Error('Agent is unavailable in OpenClaw');
    }

    const userId = params.userId || '00000000-0000-0000-0000-000000000001';
    let threadId = params.threadId;
    const sessionKey = `agent:${conn.externalAgentId}:direct:${params.projectId}:${threadId || randomUUID()}`;

    if (!threadId) {
      threadId = randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        projectId: params.projectId,
        userId: userId,
        threadType: 'direct',
        assignmentId: params.assignmentId,
        openclawSessionKey: sessionKey,
      });
    }

    // Persist user message
    const userMessageId = randomUUID();
    await db.insert(chatMessages).values({
      id: userMessageId,
      threadId: threadId,
      clientMessageId: `msg_${Date.now()}_user`,
      role: 'user',
      content: params.input,
      openclawSessionKey: sessionKey,
    });

    const executor = new OpenClawAgentExecutor();
    
    const result = await executor.execute({
      agentId: conn.externalAgentId,
      input: params.input,
      sessionKey,
    });

    // Persist assistant message
    const assistantMessageId = randomUUID();
    await db.insert(chatMessages).values({
      id: assistantMessageId,
      threadId: threadId,
      clientMessageId: `msg_${Date.now()}_assistant`,
      role: 'assistant',
      content: result.rawOutput,
      openclawSessionKey: sessionKey,
    });

    return {
      agentId: conn.externalAgentId,
      response: result.rawOutput,
      model: result.model,
      threadId,
    };
  }
}
