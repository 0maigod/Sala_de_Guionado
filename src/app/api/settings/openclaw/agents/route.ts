import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { externalAgentConnections } from '@/db/schema/agents';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const agents = await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.provider, 'openclaw'));
    return NextResponse.json(agents);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { externalAgentId, displayName, workspaceId, model, status, metadataJson } = body;

    const inserted = await db.insert(externalAgentConnections).values({
      provider: 'openclaw',
      externalAgentId,
      displayNameSnapshot: displayName || externalAgentId,
      workspaceIdSnapshot: workspaceId,
      modelSnapshot: model,
      status: status || 'available',
      metadataJson: metadataJson || {}
    }).returning();

    return NextResponse.json(inserted[0]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
