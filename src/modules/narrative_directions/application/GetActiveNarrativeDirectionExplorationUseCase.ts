import { db } from '@/db';
import { 
  narrativeDirectionExplorations, 
  narrativeDirectionDrafts, 
  narrativeDirectionDraftFields, 
  narrativeDirectionDraftFieldVersions, 
  projectMembers,
  narrativeDirectionDraftSources,
  narrativeDirectionSelectionEvents
} from '@/db/schema';
import { and, eq, isNull, desc, sql } from 'drizzle-orm';

export class GetActiveNarrativeDirectionExplorationUseCase {
  async execute(projectId: string, userId: string) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [activeExploration] = await db.select()
      .from(narrativeDirectionExplorations)
      .where(and(
        eq(narrativeDirectionExplorations.projectId, projectId),
        isNull(narrativeDirectionExplorations.archivedAt)
      ));

    if (!activeExploration) return null;

    const drafts = await db.select()
      .from(narrativeDirectionDrafts)
      .where(and(
        eq(narrativeDirectionDrafts.explorationId, activeExploration.id),
        isNull(narrativeDirectionDrafts.archivedAt)
      ))
      .orderBy(narrativeDirectionDrafts.position);

    const fields = await db.select()
      .from(narrativeDirectionDraftFields)
      .where(eq(narrativeDirectionDraftFields.directionDraftId, activeExploration.id)); // wait, fields belong to drafts, so we need to fetch them by draftIds

    const draftIds = drafts.map(d => d.id);
    let allFields: any[] = [];
    if (draftIds.length > 0) {
      allFields = await db.query.narrativeDirectionDraftFields.findMany({
        where: (fields, { inArray }) => inArray(fields.directionDraftId, draftIds)
      });
    }

    const fieldIds = allFields.map(f => f.id);
    let latestVersions = [];

    if (fieldIds.length > 0) {
      // Postgres window function or subquery is best, but we can just fetch all or use a CTE
      // Since it's a small dataset per exploration, we can fetch all versions and group in memory or use a distinct on query.
      const versionsQuery = await db.execute(sql`
        SELECT DISTINCT ON (field_id) 
          id, field_id as "fieldId", content, created_at as "createdAt"
        FROM narrative_direction_draft_field_versions
        WHERE field_id = ANY(${fieldIds})
        ORDER BY field_id, created_at DESC
      `);
      
      latestVersions = (versionsQuery as any).rows || versionsQuery;
    }

    // Also fetch sources
    const sources = await db.select().from(narrativeDirectionDraftSources).where(eq(narrativeDirectionDraftSources.explorationId, activeExploration.id));

    return {
      exploration: activeExploration,
      drafts: drafts.map(draft => {
        const draftFields = allFields.filter(f => f.directionDraftId === draft.id);
        const mappedFields = draftFields.map(f => {
          const version = latestVersions.find((v: any) => v.field_id === f.id || v.fieldId === f.id);
          return {
            ...f,
            latestVersion: version ? {
              id: version.id,
              baseFieldVersionId: version.base_field_version_id,
              content: version.content,
              structuredData: version.structured_data,
              answerStatus: version.answer_status,
              interactionMode: version.interaction_mode,
              provenance: version.provenance,
              createdAt: version.created_at,
              clientActionId: version.client_action_id,
            } : null
          };
        });

        // calculate closed count
        const closedCount = mappedFields.filter(f => 
          f.latestVersion && 
          (f.latestVersion.answerStatus === 'agreed_for_exploration' || (f.latestVersion.answerStatus === 'open' && f.latestVersion.interactionMode === 'leave_open'))
        ).length;

        const draftSources = sources.filter(s => s.derivedDirectionDraftId === draft.id);

        return {
          ...draft,
          fields: mappedFields,
          progress: { closedCount, total: 8 },
          sources: draftSources
        };
      })
    };
  }
}
