import { db } from '@/db';
import { projectAgentAssignments, externalAgentConnections } from '@/db/schema/agents';
import { eq } from 'drizzle-orm';
import { OpenClawAgentExecutor } from '../infrastructure/OpenClawAgentExecutor';

export class TestExternalAgentCompatibilityUseCase {
  async execute(params: { assignmentId: string }) {
    const [assignment] = await db.select().from(projectAgentAssignments).where(eq(projectAgentAssignments.id, params.assignmentId));
    if (!assignment) throw new Error('Assignment not found');

    const [conn] = await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.id, assignment.externalAgentConnectionId));
    if (!conn) throw new Error('Connection not found');

    const executor = new OpenClawAgentExecutor();
    
    try {
      const result = await executor.execute({
        agentId: conn.externalAgentId,
        sessionKey: `test-${Date.now()}`,
        input: 'Test ping for compatibility. Reply with {"status": "ok"}',
        timeoutMs: 15000
      });

      let status = 'compatible';
      try {
        const json = JSON.parse(result.rawOutput);
        if (!json || typeof json !== 'object') {
           status = 'invalid_output';
        }
      } catch (e) {
        status = 'invalid_output';
      }

      return {
        status,
        durationMs: result.durationMs,
        model: result.model
      };

    } catch (e: any) {
      return {
        status: 'unreachable',
        error: e.message
      };
    }
  }
}
