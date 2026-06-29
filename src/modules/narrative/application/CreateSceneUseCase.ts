import { db } from '@/db';
import { scenes, sceneVersions, revisions, projects, auditEvents, projectCounters } from '@/db/schema';
import { eq, sql, and } from 'drizzle-orm';
import { projectMembers } from '@/db/schema';

export class CreateSceneUseCase {
  async execute(params: { projectId: string; authorId: string; expectedBaseRevisionId?: string; heading: string; summary?: string; position: number }) {
    return await db.transaction(async (tx) => {
      // 0. Authorization check
      const [member] = await tx.select().from(projectMembers)
        .where(and(eq(projectMembers.projectId, params.projectId), eq(projectMembers.userId, params.authorId)))
        .limit(1);
      if (!member) throw new Error('Unauthorized: Author is not a project member');

      // 1. Get current project to check OCC and parent revision
      const projectRes = await tx.select().from(projects).where(eq(projects.id, params.projectId)).limit(1);
      if (!projectRes.length) throw new Error('Project not found');
      const project = projectRes[0];

      if (params.expectedBaseRevisionId && project.currentRevisionId !== params.expectedBaseRevisionId) {
        throw new Error('ObsoleteBaseRevisionError: The project has been modified by someone else.');
      }

      // 2. Get next revision and scene code
      const [counter] = await tx.update(projectCounters)
        .set({ 
          revisionCounter: sql`${projectCounters.revisionCounter} + 1`,
          sceneCounter: sql`${projectCounters.sceneCounter} + 1`
        })
        .where(eq(projectCounters.projectId, params.projectId))
        .returning();

      const nextRevisionNumber = counter ? counter.revisionCounter : 2;
      const sceneNum = counter ? counter.sceneCounter : 1;
      const sceneCode = `ESC-${sceneNum.toString().padStart(3, '0')}`;
      // 2. Create Revision
      const [revision] = await tx.insert(revisions).values({
        projectId: params.projectId,
        revisionNumber: nextRevisionNumber,
        parentRevisionId: project.currentRevisionId,
        authorId: params.authorId,
        reason: `Created scene: ${sceneCode}`,
      }).returning();

      // 3. Create Scene identity
      const [scene] = await tx.insert(scenes).values({
        projectId: params.projectId,
        sceneCode,
      }).returning();

      // 4. Create Scene Version
      await tx.insert(sceneVersions).values({
        sceneId: scene.id,
        revisionId: revision.id,
        position: params.position,
        heading: params.heading,
        summary: params.summary,
      });

      // 5. Update current revision
      await tx.update(projects)
        .set({ currentRevisionId: revision.id })
        .where(eq(projects.id, params.projectId));

      // 6. Audit Event
      await tx.insert(auditEvents).values({
        projectId: params.projectId,
        userId: params.authorId,
        action: 'SCENE_CREATED',
        details: { sceneId: scene.id, revisionId: revision.id },
      });

      return { scene, revision };
    });
  }
}
