import { db } from '@/db';
import { changeRequests, projects } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class SubmitChangeRequestUseCase {
  async execute(params: { projectId: string; authorId: string; intentText: string }) {
    return await db.transaction(async (tx) => {
      const [project] = await tx.select().from(projects).where(eq(projects.id, params.projectId));
      if (!project) throw new Error('Project not found');
      console.log('PROJECT FETCHED:', project);

      const [request] = await tx.insert(changeRequests).values({
        projectId: params.projectId,
        authorId: params.authorId,
        baseRevisionId: project.currentRevisionId || '00000000-0000-0000-0000-000000000000',
        intentText: params.intentText,
        status: 'pending'
      }).returning();

      return request;
    });
  }
}
