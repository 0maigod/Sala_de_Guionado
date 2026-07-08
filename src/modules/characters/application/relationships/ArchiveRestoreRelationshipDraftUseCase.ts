import { db } from '@/db';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { projectMembers } from '@/db/schema/core';
import { eq, and } from 'drizzle-orm';

export class ArchiveCharacterRelationshipDraftUseCase {
  async execute(projectId: string, userId: string, draftId: string) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    const [draft] = await db.update(characterRelationshipDrafts)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)))
      .returning();

    if (!draft) throw new Error('Relationship draft not found');

    return draft;
  }
}

export class RestoreCharacterRelationshipDraftUseCase {
  async execute(projectId: string, userId: string, draftId: string) {
    // 1. Validate membership
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    const [draft] = await db.update(characterRelationshipDrafts)
      .set({ archivedAt: null, updatedAt: new Date() })
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)))
      .returning();

    if (!draft) throw new Error('Relationship draft not found');

    return draft;
  }
}
