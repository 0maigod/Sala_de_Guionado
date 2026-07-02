import { NextRequest, NextResponse } from 'next/server';
import { DirectAgentChatUseCase } from '@/modules/ai/application/DirectAgentChatUseCase';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string, assignmentId: string }> }) {
  try {
    const { id: projectId, assignmentId } = await params;
    const { input, threadId } = await req.json();
    const useCase = new DirectAgentChatUseCase();
    const result = await useCase.execute({ projectId, assignmentId, input, threadId });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
