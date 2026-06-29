import { NextRequest, NextResponse } from 'next/server';
import { CreateProjectUseCase } from '@/modules/core/application/CreateProjectUseCase';
import { MockOIDCVerifier } from '@/modules/auth/infrastructure/MockOIDCVerifier';

const authVerifier = new MockOIDCVerifier();
const useCase = new CreateProjectUseCase();

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const payload = await authVerifier.verify(token);

    const body = await req.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const result = await useCase.execute({
      name,
      authorId: payload.sub as string,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Create project error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
