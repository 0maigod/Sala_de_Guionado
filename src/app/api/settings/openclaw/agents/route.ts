import { NextResponse } from 'next/server';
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
