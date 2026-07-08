import { NextRequest, NextResponse } from 'next/server';
import { CreateProjectUseCase } from '@/modules/core/application/CreateProjectUseCase';
import { requireAuthenticatedUser } from '@/lib/auth';

const useCase = new CreateProjectUseCase();

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const result = await useCase.execute({
      name,
      authorId: user.id,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Create project error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
