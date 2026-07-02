import { NextRequest, NextResponse } from 'next/server';
import { UpdateProjectAgentAssignmentUseCase } from '@/modules/ai/application/UpdateProjectAgentAssignmentUseCase';
import { DisableProjectAgentAssignmentUseCase } from '@/modules/ai/application/DisableProjectAgentAssignmentUseCase';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string, assignmentId: string }> }) {
  try {
    const { id: projectId, assignmentId } = await params;
    const body = await req.json();
    const useCase = new UpdateProjectAgentAssignmentUseCase();
    const result = await useCase.execute({
      projectId,
      assignmentId,
      ...body
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string, assignmentId: string }> }) {
  try {
    const { id: projectId, assignmentId } = await params;
    const useCase = new DisableProjectAgentAssignmentUseCase();
    await useCase.execute({ projectId, assignmentId });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
