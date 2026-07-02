import { NextRequest, NextResponse } from 'next/server';
import { TestExternalAgentCompatibilityUseCase } from '@/modules/ai/application/TestExternalAgentCompatibilityUseCase';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string, assignmentId: string }> }) {
  try {
    const { assignmentId } = await params;
    const useCase = new TestExternalAgentCompatibilityUseCase();
    const result = await useCase.execute({ assignmentId });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
