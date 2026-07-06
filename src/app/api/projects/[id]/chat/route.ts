import { NextRequest } from 'next/server';
import { ProcessChatTurnUseCase } from '@/modules/chat/application/ProcessChatTurnUseCase';
import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  const resolvedParams = await params; 
  const projectId = resolvedParams.id;
  
  const user = await requireAuthenticatedUser();
  await requireProjectMembership(projectId, user.id);
  const userId = user.id;

  try {
    const body = await request.json();
    const { content, clientMessageId, threadId, explicitIntent, idempotencyKey, agentIds } = body;

    if (!content || !clientMessageId) {
      return new Response('Missing required fields', { status: 400 });
    }

    const useCase = new ProcessChatTurnUseCase();
    const stream = useCase.executeStream({
      projectId,
      userId,
      content,
      clientMessageId,
      threadId,
      explicitIntent,
      idempotencyKey,
      agentIds,
      signal: request.signal,
    });

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            controller.enqueue(new TextEncoder().encode(JSON.stringify(event) + '\n'));
          }
        } catch (error: any) {
          console.error('Stream error:', error);
          if (!request.signal.aborted) {
            controller.enqueue(new TextEncoder().encode(JSON.stringify({ type: 'turn.failed', error: error.message }) + '\n'));
          }
        } finally {
          controller.close();
        }
      },
      cancel() {
      }
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'application/x-ndjson',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (err: any) {
    return new Response(err.message, { status: 500 });
  }
}
