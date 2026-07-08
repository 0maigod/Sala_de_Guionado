import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';
import { db } from '@/db';
import { projects, projectMembers, projectCounters, auditEvents, revisions } from '@/db/schema/core';
import { characters, scenes } from '@/db/schema/narrative';
import { projectAgentAssignments, perspectiveSessions, specialistPerspectives, mechanicalPerspectiveBundles } from '@/db/schema/agents';
import { agentRuns, changeRequests, showrunnerRuns } from '@/db/schema/impact';
import { storyExplorationSessions, inspirationSources } from '@/db/schema/story_plan';
import { chatThreads, chatMessages, chatTurns, chatArtifacts } from '@/db/schema/chat';
import { eq, inArray } from 'drizzle-orm';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = await params;
    const projectId = resolvedParams.id;
    const user = await requireAuthenticatedUser();
    
    // Check if the user is a member of the project (for MVP, any member can delete, 
    // ideally only 'owner' role can delete)
    const membership = await requireProjectMembership(projectId, user.id);

    // Delete related entities with 'restrict' foreign keys (reverse dependency order approx)
    await db.delete(auditEvents).where(eq(auditEvents.projectId, projectId));
    await db.delete(specialistPerspectives).where(eq(specialistPerspectives.projectId, projectId));
    
    const sessions = await db.select({ id: perspectiveSessions.id }).from(perspectiveSessions).where(eq(perspectiveSessions.projectId, projectId));
    if (sessions.length > 0) {
      await db.delete(mechanicalPerspectiveBundles).where(inArray(mechanicalPerspectiveBundles.perspectiveSessionId, sessions.map(s => s.id)));
    }
    
    await db.delete(perspectiveSessions).where(eq(perspectiveSessions.projectId, projectId));
    await db.delete(projectAgentAssignments).where(eq(projectAgentAssignments.projectId, projectId));
    
    await db.delete(showrunnerRuns).where(eq(showrunnerRuns.projectId, projectId));
    await db.delete(agentRuns).where(eq(agentRuns.projectId, projectId));
    await db.delete(changeRequests).where(eq(changeRequests.projectId, projectId));
    
    await db.delete(characters).where(eq(characters.projectId, projectId));
    await db.delete(scenes).where(eq(scenes.projectId, projectId));
    
    const threads = await db.select({ id: chatThreads.id }).from(chatThreads).where(eq(chatThreads.projectId, projectId));
    if (threads.length > 0) {
      const threadIds = threads.map(t => t.id);
      
      const messages = await db.select({ id: chatMessages.id }).from(chatMessages).where(inArray(chatMessages.threadId, threadIds));
      if (messages.length > 0) {
        const messageIds = messages.map(m => m.id);
        
        const turns = await db.select({ id: chatTurns.id }).from(chatTurns).where(inArray(chatTurns.messageId, messageIds));
        if (turns.length > 0) {
          const turnIds = turns.map(t => t.id);
          await db.delete(chatArtifacts).where(inArray(chatArtifacts.turnId, turnIds));
          await db.delete(chatTurns).where(inArray(chatTurns.id, turnIds));
        }
        
        await db.delete(chatMessages).where(inArray(chatMessages.id, messageIds));
      }
      
      await db.delete(chatThreads).where(inArray(chatThreads.id, threadIds));
    }

    const expSessions = await db.select({ id: storyExplorationSessions.id }).from(storyExplorationSessions).where(eq(storyExplorationSessions.projectId, projectId));
    if (expSessions.length > 0) {
      const expSessionIds = expSessions.map(s => s.id);
      await db.delete(inspirationSources).where(inArray(inspirationSources.sessionId, expSessionIds));
      await db.delete(storyExplorationSessions).where(eq(storyExplorationSessions.projectId, projectId));
    }
    
    await db.delete(revisions).where(eq(revisions.projectId, projectId));

    await db.delete(projectMembers).where(eq(projectMembers.projectId, projectId));
    await db.delete(projectCounters).where(eq(projectCounters.projectId, projectId));
    
    // Finally delete the project
    await db.delete(projects).where(eq(projects.id, projectId));

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('Failed to delete project', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
