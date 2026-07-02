import { db } from '@/db';
import { projectAgentAssignments } from '@/db/schema/agents';
import { eq, and, ne } from 'drizzle-orm';

export interface UpdateAgentAssignmentRequest {
  assignmentId: string;
  projectId: string;
  executionRole?: 'specialist' | 'showrunner' | 'evaluator';
  outputContract?: string;
  required?: boolean;
  enabled?: boolean;
  displayOrder?: number;
}

export class UpdateProjectAgentAssignmentUseCase {
  async execute(req: UpdateAgentAssignmentRequest) {
    return await db.transaction(async (tx) => {
      const [assignment] = await tx.select().from(projectAgentAssignments)
        .where(
          and(
            eq(projectAgentAssignments.id, req.assignmentId),
            eq(projectAgentAssignments.projectId, req.projectId)
          )
        );

      if (!assignment) {
        throw new Error('Assignment not found');
      }

      const newRole = req.executionRole || assignment.executionRole;
      const newEnabled = req.enabled !== undefined ? req.enabled : assignment.enabled;

      // Validar regla MVP: Solo un showrunner activo por proyecto
      if (newRole === 'showrunner' && newEnabled === true) {
        const [existingShowrunner] = await tx.select().from(projectAgentAssignments).where(
          and(
            eq(projectAgentAssignments.projectId, req.projectId),
            eq(projectAgentAssignments.executionRole, 'showrunner'),
            eq(projectAgentAssignments.enabled, true),
            ne(projectAgentAssignments.id, req.assignmentId)
          )
        );
        
        if (existingShowrunner) {
          throw new Error('There is already an active showrunner for this project. Disable it first.');
        }
      }

      const updates: any = { updatedAt: new Date() };
      if (req.executionRole !== undefined) updates.executionRole = req.executionRole;
      if (req.outputContract !== undefined) updates.outputContract = req.outputContract;
      if (req.required !== undefined) updates.required = req.required;
      if (req.enabled !== undefined) updates.enabled = req.enabled;
      if (req.displayOrder !== undefined) updates.displayOrder = req.displayOrder;

      const [updated] = await tx.update(projectAgentAssignments)
        .set(updates)
        .where(eq(projectAgentAssignments.id, req.assignmentId))
        .returning();

      return updated;
    });
  }
}
