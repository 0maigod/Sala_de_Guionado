import { db } from '@/db';
import { projects, revisions, projectMembers, auditEvents, projectCounters } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class CreateProjectUseCase {
  async execute(params: { name: string; authorId: string; authorRole?: string }) {
    return await db.transaction(async (tx) => {
      // 1. Create Project (without current_revision_id yet)
      const [project] = await tx.insert(projects).values({
        name: params.name,
      }).returning();

      // 2. Create REV-001
      const [revision] = await tx.insert(revisions).values({
        projectId: project.id,
        revisionNumber: 1,
        authorId: params.authorId,
        reason: 'Initial project creation',
      }).returning();

      // 3. Update Project with current_revision_id
      await tx.update(projects)
        .set({ currentRevisionId: revision.id })
        .where(eq(projects.id, project.id));

      // 4. Initialize Project Counters
      await tx.insert(projectCounters).values({
        projectId: project.id,
        sceneCounter: 0,
        revisionCounter: 1, // We just created REV-001
      });

      // 5. Create ProjectMember owner
      await tx.insert(projectMembers).values({
        projectId: project.id,
        userId: params.authorId,
        role: params.authorRole || 'owner',
      });

      // 6. Create AuditEvent
      await tx.insert(auditEvents).values({
        projectId: project.id,
        userId: params.authorId,
        action: 'PROJECT_CREATED',
        details: { revisionId: revision.id },
      });

      project.currentRevisionId = revision.id;

      return { project, revision };
    });
  }
}
