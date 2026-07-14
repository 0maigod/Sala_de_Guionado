import { db } from '@/db';
import { narrativeDirectionDrafts, narrativeDirectionDraftFields, narrativeDirectionDraftFieldVersions, narrativeDirectionDraftSources, projectMembers } from '@/db/schema';
import { and, eq, desc } from 'drizzle-orm';
import crypto from 'crypto';

export class DuplicateNarrativeDirectionDraftUseCase {
  async execute(projectId: string, userId: string, draftId: string, newTitle: string, clientActionId: string) {
    const [membership] = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!membership) throw new Error("Unauthorized");

    const [sourceDraft] = await db.select().from(narrativeDirectionDrafts).where(and(eq(narrativeDirectionDrafts.id, draftId), eq(narrativeDirectionDrafts.projectId, projectId)));
    if (!sourceDraft) throw new Error("Source draft not found");

    return await db.transaction(async (tx) => {
      const newDraftId = crypto.randomUUID();
      const [newDraft] = await tx.insert(narrativeDirectionDrafts).values({
        id: newDraftId,
        explorationId: sourceDraft.explorationId,
        projectId,
        title: newTitle,
        position: sourceDraft.position + 1,
        createdBy: userId,
        status: 'draft', // reset to draft since fields will need review
      }).returning();

      // Register derivation
      await tx.insert(narrativeDirectionDraftSources).values({
        derivedDirectionDraftId: newDraftId,
        sourceDirectionDraftId: draftId,
        explorationId: sourceDraft.explorationId,
        derivationType: 'duplicate',
      });

      const sourceFields = await tx.select().from(narrativeDirectionDraftFields).where(eq(narrativeDirectionDraftFields.directionDraftId, draftId));

      for (const field of sourceFields) {
        const newFieldId = crypto.randomUUID();
        await tx.insert(narrativeDirectionDraftFields).values({
          id: newFieldId,
          directionDraftId: newDraftId,
          sectionKey: field.sectionKey,
        });

        // Get the latest version of this field if any
        const [latestVersion] = await tx.select()
          .from(narrativeDirectionDraftFieldVersions)
          .where(eq(narrativeDirectionDraftFieldVersions.fieldId, field.id))
          .orderBy(desc(narrativeDirectionDraftFieldVersions.createdAt))
          .limit(1);

        if (latestVersion) {
          const combinedMetadata = {
            ...(latestVersion.structuredData as object || {}),
            duplicatedFromVersionId: latestVersion.id,
          };

          await tx.insert(narrativeDirectionDraftFieldVersions).values({
            id: crypto.randomUUID(),
            fieldId: newFieldId,
            baseFieldVersionId: null, // this is the first version of the new field
            content: latestVersion.content,
            structuredData: combinedMetadata,
            answerStatus: 'needs_review', // Required by UX rules for duplicates
            interactionMode: latestVersion.interactionMode,
            provenance: 'combined', // Or could be original provenance, but user said 'needs_review' and combined.
            sourceArtifactId: latestVersion.sourceArtifactId,
            sourceMessageIds: latestVersion.sourceMessageIds,
            sourceAgentId: latestVersion.sourceAgentId,
            clientActionId: crypto.randomUUID(), // unique for this creation
            createdBy: userId,
          });
        }
      }

      return newDraft;
    });
  }
}
