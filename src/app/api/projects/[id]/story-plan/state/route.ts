import { NextRequest, NextResponse } from 'next/server';
import { GetStoryExplorationStateUseCase } from '@/modules/story-plan/application/GetStoryExplorationStateUseCase';

import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const projectId = resolvedParams.id;
    const user = await requireAuthenticatedUser();
    await requireProjectMembership(projectId, user.id);
    
    console.log('GET STATE PARAMS:', resolvedParams);
    const useCase = new GetStoryExplorationStateUseCase();
    const state = await useCase.execute(resolvedParams.id);

    return NextResponse.json(state, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching story exploration state:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
