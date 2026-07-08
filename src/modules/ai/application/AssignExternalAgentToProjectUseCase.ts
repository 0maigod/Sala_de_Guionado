import { db } from '@/db';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs } from '@/db/schema/agents';
import { eq, and } from 'drizzle-orm';

export interface AssignAgentRequest {
  projectId: string;
  externalAgentConnectionId: string;
  executionRole: 'specialist' | 'showrunner' | 'evaluator';
  outputContract: string;
  required?: boolean;
  enabled?: boolean;
  displayOrder?: number;
}

export class AssignExternalAgentToProjectUseCase {
  async execute(req: AssignAgentRequest) {
    return await db.transaction(async (tx) => {
      // Validar conexión
      const [conn] = await tx.select().from(externalAgentConnections)
        .where(eq(externalAgentConnections.id, req.externalAgentConnectionId));
        
      if (!conn) {
        throw new Error('External agent connection not found');
      }

      // Validar regla MVP: Solo un showrunner activo por proyecto
      if (req.executionRole === 'showrunner' && req.enabled !== false) {
        const [existingShowrunner] = await tx.select().from(projectAgentAssignments).where(
          and(
            eq(projectAgentAssignments.projectId, req.projectId),
            eq(projectAgentAssignments.executionRole, 'showrunner'),
            eq(projectAgentAssignments.enabled, true)
          )
        );
        
        if (existingShowrunner) {
          throw new Error('There is already an active showrunner for this project. Disable it first.');
        }
      }
      let brief = await tx.select().from(agentExecutionBriefs).limit(1);
      let briefId = brief[0]?.id || '00000000-0000-0000-0000-000000000000';

      // Insertar asignación
      const [assignment] = await tx.insert(projectAgentAssignments).values({
        projectId: req.projectId,
        externalAgentConnectionId: req.externalAgentConnectionId,
        executionRole: req.executionRole,
        executionBriefId: briefId,
        outputContract: req.outputContract,
        required: req.required ?? false,
        enabled: req.enabled ?? true,
        displayOrder: req.displayOrder ?? 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).returning();

      return assignment;
    });
  }
}
