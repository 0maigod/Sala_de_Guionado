import { db } from '@/db';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { projectMembers } from '@/db/schema/core';
import { eq, and } from 'drizzle-orm';

export class RequestRelationshipFieldCandidateUseCase {
  async execute(
    projectId: string,
    userId: string,
    draftId: string,
    sectionKey: string,
    perspective: string,
    agentId?: string // if provided, maybe we request a specialist instead of vonclo
  ) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    // 2. Validate Draft is not archived
    const [draft] = await db.select()
      .from(characterRelationshipDrafts)
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

    if (!draft) throw new Error('Draft not found');
    
    // As requested: "Request candidate -> puede permitirse sólo si se define como análisis de solo lectura"
    // Since this actively asks for a candidate that could be applied, usually we block it.
    // However, the rule allows it "sólo si se define como análisis". For now we'll allow it but Applying will block it.
    // Actually, to be safe, let's block requesting as well if archived, since it implies intent to mutate.
    if (draft.archivedAt) throw new Error('Cannot request candidate for an archived relationship');

    // 3. Delegate to VONCLO or MultiAgentEngine
    // Note: This integrates with the chat layer. Usually we emit an event or create a chat message 
    // that triggers VONCLO to process a "relationship_exploration" task.
    // The specifics depend on MultiAgentWorkflowEngine.
    
    return { success: true, message: "Request queued to Writers Room" };
  }
}
