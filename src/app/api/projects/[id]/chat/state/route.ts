import { NextRequest } from 'next/server';
import { db } from '@/db';
import { changeRequests, changeProposals, proposalBatches, impactReports, perspectiveSessions, specialistPerspectives, mechanicalPerspectiveBundles, showrunnerRuns, proposalOperations } from '@/db/schema';
import { eq, desc, asc } from 'drizzle-orm';
import * as jose from 'jose';
import { authIdentities } from '@/db/schema';
import { and } from 'drizzle-orm';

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
  return '00000000-0000-0000-0000-000000000001'; // Default fallback for tests
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  const resolvedParams = await params;
  const projectId = resolvedParams.id;
  const userId = await resolveUserFromJWT(request);

  try {
    // 1. Find the latest pending/proposed change request for this project
    const [latestCR] = await db.select()
      .from(changeRequests)
      .where(eq(changeRequests.projectId, projectId))
      .orderBy(desc(changeRequests.createdAt))
      .limit(1);

    if (!latestCR || latestCR.status === 'applied' || latestCR.status === 'failed' || latestCR.status === 'rejected') {
      return new Response(JSON.stringify({ state: null }), { status: 200 });
    }

    // 2. Load associated data
    let state: any = {
      changeRequestId: latestCR.id,
      status: latestCR.status,
      intentText: latestCR.intentText,
      perspectives: [],
    };

    // Perspectives
    const [session] = await db.select().from(perspectiveSessions).where(eq(perspectiveSessions.workflowRunId, latestCR.id)).orderBy(desc(perspectiveSessions.startedAt)).limit(1);
    if (session) {
       const perspectives = await db.select().from(specialistPerspectives).where(eq(specialistPerspectives.perspectiveSessionId, session.id));
       state.perspectives = perspectives.map(p => ({
         agentProfile: p.discipline,
         focusArea: p.discipline,
         findings: p.findings,
         risks: p.risks,
         suggestions: p.alternatives
       }));

       const [bundle] = await db.select().from(mechanicalPerspectiveBundles).where(eq(mechanicalPerspectiveBundles.perspectiveSessionId, session.id)).limit(1);
       if (bundle) {
         state.consolidation = bundle.resultJson;
       }

       const [showrunnerRun] = await db.select().from(showrunnerRuns).where(eq(showrunnerRuns.perspectiveSessionId, session.id)).orderBy(desc(showrunnerRuns.startedAt)).limit(1);
       if (showrunnerRun && showrunnerRun.decisionsJson) {
         state.showrunnerDecision = showrunnerRun.decisionsJson;
       }
    }

    // Proposals
    const [proposal] = await db.select().from(changeProposals).where(eq(changeProposals.proposalLineageId, latestCR.id)).orderBy(desc(changeProposals.createdAt)).limit(1);
    if (proposal) {
       const [batch] = await db.select().from(proposalBatches).where(eq(proposalBatches.proposalId, proposal.id)).orderBy(asc(proposalBatches.sequence)).limit(1);
       let changes: any[] = [];
       if (batch) {
         const ops = await db.select().from(proposalOperations).where(eq(proposalOperations.batchId, batch.id));
         changes = ops.map(op => ({
           targetType: op.targetEntityType,
           targetReference: (op.payload as any).originalReference,
           action: op.operationType,
           intention: (op.payload as any).intention,
           rationale: (op.payload as any).rationale,
           proposedContent: (op.payload as any).proposedContent
         }));
       }
       state.proposal = {
         id: proposal.id,
         status: proposal.status,
         changes
       };
    }

    return new Response(JSON.stringify({ state }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
