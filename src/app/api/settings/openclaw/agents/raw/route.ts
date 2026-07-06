import { NextResponse } from 'next/server';
import { OpenClawExternalAgentCatalog } from '@/modules/ai/infrastructure/OpenClawExternalAgentCatalog';

export async function GET() {
  try {
    const catalog = new OpenClawExternalAgentCatalog();
    const agents = await catalog.listAvailableAgents();
    return NextResponse.json(agents);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
