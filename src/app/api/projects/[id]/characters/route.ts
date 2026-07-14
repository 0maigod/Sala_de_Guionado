import { NextRequest, NextResponse } from 'next/server';
import { CreateCharacterUseCase } from '@/modules/narrative/application/CreateCharacterUseCase';
import { MockOIDCVerifier } from '@/modules/auth/infrastructure/MockOIDCVerifier';

const authVerifier = new MockOIDCVerifier();
const useCase = new CreateCharacterUseCase();

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const payload = await authVerifier.verify(token);

    const body = await req.json();
    const { name, role, description, initialFacts } = body;

    if (!name || !role) {
      return NextResponse.json({ error: 'Name and role are required' }, { status: 400 });
    }

    const result = await useCase.execute({
      projectId: resolvedParams.id,
      authorId: payload.sub as string,
      name,
      role,
      description,
      initialFacts: initialFacts || [],
      clientActionId: body.clientActionId || require('crypto').randomUUID(),
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Create character error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
