import { NextRequest, NextResponse } from 'next/server';
import { StartExplorationUseCase } from '@/modules/story-plan/application/StartExplorationUseCase';
import { StartExplorationRequestSchema } from '@/modules/story-plan/domain/StoryPlanContracts';
import { db } from '@/db';
import { users } from '@/db/schema';

async function resolveUser(): Promise<string> {
  const [firstUser] = await db.select().from(users).limit(1);
  return firstUser?.id || '00000000-0000-0000-0000-000000000001';
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const userId = await resolveUser();
    
    const payload = {
      ...body,
      projectId: resolvedParams.id,
      userId,
    };

    const parsed = StartExplorationRequestSchema.safeParse(payload);
    if (!parsed.success) {
      console.error('Validation error for explore payload:', parsed.error);
      return NextResponse.json({ error: 'Invalid payload', details: parsed.error }, { status: 400 });
    }

    const useCase = new StartExplorationUseCase();
    const state = await useCase.execute(parsed.data);

    return NextResponse.json(state, { status: 200 });
  } catch (error: any) {
    console.error('Error starting story exploration:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
