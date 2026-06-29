import { db } from '@/db';
import { characters, characterVersions, characterFacts, characterFactVersions, revisions, projects, auditEvents, projectCounters } from '@/db/schema';
import { eq, sql, and } from 'drizzle-orm';
import { projectMembers } from '@/db/schema';

export class CreateCharacterUseCase {
  async execute(params: { projectId: string; authorId: string; expectedBaseRevisionId?: string; name: string; role: string; description?: string; initialFacts: string[] }) {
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

      // 2. Get next revision number
      const [counter] = await tx.update(projectCounters)
        .set({ revisionCounter: sql`${projectCounters.revisionCounter} + 1` })
        .where(eq(projectCounters.projectId, params.projectId))
        .returning();
      
      let nextRevisionNumber = counter ? counter.revisionCounter : 2;

      // 2. Create Revision
      const [revision] = await tx.insert(revisions).values({
        projectId: params.projectId,
        revisionNumber: nextRevisionNumber,
        parentRevisionId: project.currentRevisionId,
        authorId: params.authorId,
        reason: `Created character: ${params.name}`,
      }).returning();

      // 3. Create Character identity
      const [character] = await tx.insert(characters).values({
        projectId: params.projectId,
      }).returning();

      // 4. Create Character Version
      await tx.insert(characterVersions).values({
        characterId: character.id,
        revisionId: revision.id,
        name: params.name,
        role: params.role,
        description: params.description,
      });

      // 5. Create initial facts
      for (const factText of params.initialFacts) {
        const [fact] = await tx.insert(characterFacts).values({
          characterId: character.id,
        }).returning();

        await tx.insert(characterFactVersions).values({
          factId: fact.id,
          revisionId: revision.id,
          factText,
        });
      }

      // 6. Update current revision
      await tx.update(projects)
        .set({ currentRevisionId: revision.id })
        .where(eq(projects.id, params.projectId));

      // 7. Audit Event
      await tx.insert(auditEvents).values({
        projectId: params.projectId,
        userId: params.authorId,
        action: 'CHARACTER_CREATED',
        details: { characterId: character.id, revisionId: revision.id },
      });

      return { character, revision };
    });
  }
}
