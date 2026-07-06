import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { externalAgentConnections, projectAgentAssignments, agentExecutionBriefs } from '@/db/schema/agents';
import { eq } from 'drizzle-orm';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { displayNameSnapshot, specialty } = body;

    const updates: any = {};
    if (displayNameSnapshot !== undefined) {
      updates.displayNameSnapshot = displayNameSnapshot;
    }
    
    // Si queremos guardar la especialidad, la guardamos en metadataJson
    if (specialty !== undefined) {
      const existing = await db.select().from(externalAgentConnections).where(eq(externalAgentConnections.id, id)).limit(1);
      if (existing.length > 0) {
        const currentMeta = (existing[0].metadataJson as any) || {};
        updates.metadataJson = { ...currentMeta, specialty };
      }
    }

    if (Object.keys(updates).length > 0) {
      await db.update(externalAgentConnections)
        .set(updates)
        .where(eq(externalAgentConnections.id, id));
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // Manual Cascade Delete para evitar foreign key constraint errors
    await db.delete(projectAgentAssignments).where(eq(projectAgentAssignments.externalAgentConnectionId, id));
    await db.delete(agentExecutionBriefs).where(eq(agentExecutionBriefs.externalAgentConnectionId, id));
    
    // Ahora borrar la conexión
    await db.delete(externalAgentConnections).where(eq(externalAgentConnections.id, id));
    return NextResponse.json({ success: true });
  } catch (e: any) {
    // Si todavía hay dependencias (ej. specialistPerspectives), fallará
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
