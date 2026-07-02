import { NextRequest } from 'next/server';
import { ProcessChatTurnUseCase } from '@/modules/chat/application/ProcessChatTurnUseCase';
import * as jose from 'jose';
import { db } from '@/db';
import { authIdentities, users } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

async function resolveUserFromJWT(req: NextRequest): Promise<string> {
  const authHeader = req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-for-test');
      
      const { payload } = await jose.jwtVerify(token, secret, {
        issuer: process.env.JWT_ISSUER || 'urn:sala-guionistas:issuer',
        audience: process.env.JWT_AUDIENCE || 'urn:sala-guionistas:audience',
        algorithms: ['HS256', 'RS256']
      });

      const issuer = payload.iss!;
      const subject = payload.sub!;

      const [identity] = await db.select().from(authIdentities)
        .where(and(eq(authIdentities.provider, issuer), eq(authIdentities.providerId, subject)))
        .limit(1);

      if (identity) {
        return identity.userId;
      }
    } catch (e) {
      console.error('JWT Verification failed:', e);
    }
  }
  
  const [firstUser] = await db.select().from(users).limit(1);
  return firstUser?.id || '00000000-0000-0000-0000-000000000001';
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  const resolvedParams = await params; 
  const projectId = resolvedParams.id;
  const userId = await resolveUserFromJWT(request);

  try {
    const body = await request.json();
    const { content, clientMessageId, threadId, explicitIntent, idempotencyKey } = body;

    if (!content || !clientMessageId || !idempotencyKey) {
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
