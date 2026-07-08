import { NextResponse } from 'next/server';
import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';
import { db } from '@/db';
import { storyExplorationSessions } from '@/db/schema/story_plan';
import { eq, and } from 'drizzle-orm';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const resolvedParams = await params;
    const projectId = resolvedParams.id;
    
    await requireProjectMembership(projectId, user.id);

    const body = await request.json();
    const { action, questionKey, interactionMode, questionnaireVersion } = body;

    if (action !== 'select_mode') {
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }

    // Upsert the session for this project and questionnaire
    let session = await db.query.storyExplorationSessions.findFirst({
      where: and(
        eq(storyExplorationSessions.projectId, projectId),
        eq(storyExplorationSessions.questionnaireKey, 'story-plan-exploration'),
        eq(storyExplorationSessions.status, 'active')
      )
    });

    if (!session) {
      const [newSession] = await db.insert(storyExplorationSessions).values({
        projectId,
        questionnaireKey: 'story-plan-exploration',
        questionnaireVersion: questionnaireVersion || 'v1',
        activeQuestionKey: questionKey,
        createdBy: user.id
      }).returning();
      session = newSession;
    } else {
      // Update active question
      const [updatedSession] = await db.update(storyExplorationSessions)
        .set({ activeQuestionKey: questionKey, updatedAt: new Date() })
        .where(eq(storyExplorationSessions.id, session.id))
        .returning();
      session = updatedSession;
    }

    return NextResponse.json({ success: true, sessionId: session.id });

  } catch (error) {
    console.error('Error processing exploration command:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
