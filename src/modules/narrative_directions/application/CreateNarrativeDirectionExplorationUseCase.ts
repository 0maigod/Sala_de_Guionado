import { db } from '@/db';
import { narrativeDirectionExplorations, projects, projectMembers } from '@/db/schema';
import { and, eq, isNull } from 'drizzle-orm';
import crypto from 'crypto';

export class CreateNarrativeDirectionExplorationUseCase {
  async execute(projectId: string, userId: string, questionnaireKey: string, questionnaireVersion: string) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
    if (!project) throw new Error("Project not found");

    // Validar exploración activa única (unique index also protects this, but we validate for better error msg)
    const [existingActive] = await db.select()
      .from(narrativeDirectionExplorations)
      .where(and(
        eq(narrativeDirectionExplorations.projectId, projectId),
        eq(narrativeDirectionExplorations.questionnaireKey, questionnaireKey),
        isNull(narrativeDirectionExplorations.archivedAt)
      ));

    if (existingActive) {
      throw new Error("There is already an active exploration for this questionnaire in this project. Please archive it before creating a new one.");
    }

    const [exploration] = await db.insert(narrativeDirectionExplorations).values({
      id: crypto.randomUUID(),
      projectId,
      questionnaireKey,
      questionnaireVersion,
      createdBy: userId,
      status: 'draft',
    }).returning();

    return exploration;
  }
}
