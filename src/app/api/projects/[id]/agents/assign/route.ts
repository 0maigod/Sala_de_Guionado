import { NextRequest, NextResponse } from 'next/server';
import { AssignExternalAgentToProjectUseCase } from '@/modules/ai/application/AssignExternalAgentToProjectUseCase';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;
    const body = await req.json();
    const useCase = new AssignExternalAgentToProjectUseCase();
    const result = await useCase.execute({
      projectId,
      ...body
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
