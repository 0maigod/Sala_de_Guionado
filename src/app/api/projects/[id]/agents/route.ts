import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { projectAgentAssignments, externalAgentConnections, agentExecutionBriefs } from '@/db/schema/agents';
import { eq, and } from 'drizzle-orm';

import { requireAuthenticatedUser, requireProjectMembership } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;
    const user = await requireAuthenticatedUser();
    await requireProjectMembership(projectId, user.id);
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

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;
    const user = await requireAuthenticatedUser();
    await requireProjectMembership(projectId, user.id);
    const body = await req.json();
    const { connectionId } = body;

    // Get the global specialty to use as executionRole
    const conn = await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.id, connectionId)).limit(1);
    if (!conn.length) return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
    const specialty = (conn[0].metadataJson as any)?.specialty || 'specialist';

    // Need a dummy or first brief for now (MVP)
    let brief = await db.select().from(agentExecutionBriefs).limit(1);
    let briefId = brief[0]?.id;

    if (!briefId) {
      const newBrief = await db.insert(agentExecutionBriefs).values({
        stableKey: 'dummy-brief',
        version: 1,
        externalAgentConnectionId: connectionId,
        roleSummary: 'Dummy brief',
        responsibilitiesJson: [],
        prohibitionsJson: [],
        outputContract: 'specialist-perspective',
        outputContractVersion: 'v1',
        createdBy: user.id
      }).returning();
      briefId = newBrief[0].id;
    }

    const assignment = await db.insert(projectAgentAssignments).values({
      projectId,
      externalAgentConnectionId: connectionId,
      executionRole: specialty,
      executionBriefId: briefId,
      outputContract: 'specialist-perspective'
    }).returning();

    return NextResponse.json(assignment[0]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;
    const user = await requireAuthenticatedUser();
    await requireProjectMembership(projectId, user.id);
    const connectionId = req.nextUrl.searchParams.get('connectionId');
    if (!connectionId) return NextResponse.json({ error: 'connectionId required' }, { status: 400 });

    await db.delete(projectAgentAssignments)
      .where(and(eq(projectAgentAssignments.projectId, projectId), eq(projectAgentAssignments.externalAgentConnectionId, connectionId)));
    
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
