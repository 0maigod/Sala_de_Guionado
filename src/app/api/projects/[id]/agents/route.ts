import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { projectAgentAssignments, externalAgentConnections } from '@/db/schema/agents';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;
    const assignments = await db
      .select({
        assignment: projectAgentAssignments,
        conn: externalAgentConnections
      })
      .from(projectAgentAssignments)
      .innerJoin(externalAgentConnections, eq(projectAgentAssignments.externalAgentConnectionId, externalAgentConnections.id))
      .where(eq(projectAgentAssignments.projectId, projectId));
    return NextResponse.json(assignments);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
