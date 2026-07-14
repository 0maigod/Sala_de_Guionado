import { db } from '@/db';
import { narrativeDirectionDrafts, narrativeDirectionDraftFields, projectMembers, narrativeDirectionExplorations } from '@/db/schema';
import { and, eq } from 'drizzle-orm';
import crypto from 'crypto';

export class CreateNarrativeDirectionDraftUseCase {
  async execute(projectId: string, userId: string, explorationId: string, title: string, position: number = 0) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [exploration] = await db.select().from(narrativeDirectionExplorations).where(and(eq(narrativeDirectionExplorations.id, explorationId), eq(narrativeDirectionExplorations.projectId, projectId)));
    if (!exploration) throw new Error("Exploration not found");

    return await db.transaction(async (tx) => {
      const draftId = crypto.randomUUID();
      const [draft] = await tx.insert(narrativeDirectionDrafts).values({
        id: draftId,
        explorationId,
        projectId,
        title,
        position,
        createdBy: userId,
        status: 'draft',
      }).returning();

      const sectionKeys: ('tone_and_atmosphere' | 'conflict_engine' | 'stakes_and_dilemmas' | 'thematic_axes' | 'character_trajectories' | 'escalation_logic' | 'resolution_horizon' | 'main_arc_pitch')[] = [
        'tone_and_atmosphere',
        'conflict_engine',
        'stakes_and_dilemmas',
        'thematic_axes',
        'character_trajectories',
        'escalation_logic',
        'resolution_horizon',
        'main_arc_pitch'
      ];

      const fieldsToInsert = sectionKeys.map(key => ({
        id: crypto.randomUUID(),
        directionDraftId: draftId,
        sectionKey: key,
      }));

      await tx.insert(narrativeDirectionDraftFields).values(fieldsToInsert);

      return draft;
    });
  }
}
