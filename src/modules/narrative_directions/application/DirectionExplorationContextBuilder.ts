import { db } from '@/db';
import { projects, revisions } from '@/db/schema/core';
import { eq, inArray } from 'drizzle-orm';
import { narrativeDirectionDrafts, narrativeDirectionDraftFields, narrativeDirectionDraftFieldVersions } from '@/db/schema/narrative_directions';

export class DirectionExplorationContextBuilder {
  async buildSnapshot(projectId: string, explorationId: string) {
    const projectInfoArray = await db.select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);
    const projectInfo = projectInfoArray[0];



    const drafts = await db.select()
      .from(narrativeDirectionDrafts)
      .where(eq(narrativeDirectionDrafts.explorationId, explorationId));

    const draftIds = drafts.map(d => d.id);
    let fields: any[] = [];
    let versions: any[] = [];

    if (draftIds.length > 0) {
      fields = await db.select()
        .from(narrativeDirectionDraftFields)
        .where(inArray(narrativeDirectionDraftFields.directionDraftId, draftIds));

      const fieldIds = fields.map(f => f.id);
      if (fieldIds.length > 0) {
        versions = await db.select()
          .from(narrativeDirectionDraftFieldVersions)
          .where(inArray(narrativeDirectionDraftFieldVersions.fieldId, fieldIds));
      }
    }

    let context = `=== PROJECT SNAPSHOT ===\n`;
    context += `Project Name: ${projectInfo?.name || 'Unknown'}\n`;
    
    if (projectInfo) {
      // In a real query we'd join project_principles, but we omit it here 
      // for simplicity and budget, or query it manually:
      // const principles = await db.select().from(projectPrinciples).where(eq(projectPrinciples.projectId, projectId));
    }

    context += `\n=== NARRATIVE DIRECTION DRAFTS ===\n`;
    
    if (drafts.length === 0) {
      context += `(No current drafts. This is a blank exploration.)\n`;
    } else {
      for (const draft of drafts) {
        context += `\n--- DRAFT: ${draft.title} ---\n`;
        const draftFields = fields.filter(f => f.directionDraftId === draft.id);
        for (const field of draftFields) {
          const fieldVersions = versions.filter(v => v.fieldId === field.id);
          const latestVersion = fieldVersions.length > 0 
            ? fieldVersions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]
            : null;
            
          context += `[${field.sectionKey}]: `;
          if (latestVersion && latestVersion.content) {
            context += `${latestVersion.content}\n`;
          } else {
            context += `(Unresolved)\n`;
          }
        }
      }
    }

    // Keep it short and under the token budget to avoid openclaw crashes
    // Only essential narrative context.
    
    return context;
  }
}
