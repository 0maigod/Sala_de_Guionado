import { NextResponse } from 'next/server';
// Note: for now this just acts as a stub to mimic the story-plan command endpoint
// In the future it might trigger background LLM jobs or record state.

export async function POST(request: Request, { params }: { params: Promise<{ id: string, draftId: string }> }) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    
    // Log or process the interactionMode switch if necessary.
    // We just return success since the frontend handles UI state.
    
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
