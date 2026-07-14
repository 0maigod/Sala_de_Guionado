import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { RequestRelationshipCoherenceReviewUseCase } from '@/modules/characters/application/relationships/RequestRelationshipCoherenceReviewUseCase';
import { db } from '@/db';
import { narrativeArtifacts } from '@/db/schema/artifacts';
import { and, eq, desc } from 'drizzle-orm';

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string; draftId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const params = await props.params;
    const { id: projectId, draftId } = params;

    const body = await req.json();
    const { executionMode, clientActionId, selectedAssignmentIds } = body;

    const useCase = new RequestRelationshipCoherenceReviewUseCase();

    const stream = await useCase.execute(
      projectId,
      user.id,
      draftId,
      clientActionId,
      executionMode,
      req.signal,
      selectedAssignmentIds
    );

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Error generating coherence review:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string; draftId: string }> }
) {
  try {
    await requireAuthenticatedUser();
    const params = await props.params;
    const { id: projectId, draftId } = params;

    const artifacts = await db.select()
      .from(narrativeArtifacts)
      .where(
        and(
          eq(narrativeArtifacts.projectId, projectId),
          eq(narrativeArtifacts.targetId, draftId),
          eq(narrativeArtifacts.artifactType, 'relationship_coherence_review')
        )
      )
      .orderBy(desc(narrativeArtifacts.createdAt));
      
    return NextResponse.json(artifacts);

  } catch (error: any) {
    console.error('Error fetching coherence reviews:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
