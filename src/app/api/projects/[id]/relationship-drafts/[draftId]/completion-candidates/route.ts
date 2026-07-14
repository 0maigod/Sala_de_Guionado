import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { RequestRelationshipCompletionCandidateUseCase } from '@/modules/characters/application/relationships/RequestRelationshipCompletionCandidateUseCase';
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
    const { generationMode, executionMode, includeExplicitlyOpen, clientActionId, selectedAssignmentIds } = body;

    const useCase = new RequestRelationshipCompletionCandidateUseCase();

    // Pass the AbortSignal from NextRequest so we can handle cancellation
    const stream = await useCase.execute(
      projectId,
      user.id,
      draftId,
      clientActionId,
      generationMode,
      executionMode,
      req.signal,
      includeExplicitlyOpen,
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
    console.error('Error generating relationship candidate:', error);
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
          eq(narrativeArtifacts.artifactType, 'relationship_completion_candidate')
        )
      )
      // order by createdAt desc
      // Assuming createdAt is available or id is sequential. Actually we can sort in memory if not natively supported, 
      // but Drizzle has desc()
      // We need to import desc from drizzle-orm
      .orderBy(narrativeArtifacts.createdAt);
      
    // Return latest or all? Usually latest is enough, let's return all so UI can pick latest.
    return NextResponse.json(artifacts.reverse());

  } catch (error: any) {
    console.error('Error fetching relationship candidates:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
