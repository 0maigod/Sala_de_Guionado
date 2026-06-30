import { db } from '@/db';
import { changeProposals, showrunnerRuns, changeRequests, impactItems } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { BuildNarrativeContextUseCase } from './BuildNarrativeContextUseCase';
import { MechanicalPerspectiveConsolidator } from '@/modules/ai/application/MechanicalPerspectiveConsolidator';
import { RunShowrunnerUseCase } from '@/modules/ai/application/RunShowrunnerUseCase';
import { CompileProposalOperationsUseCase } from './CompileProposalOperationsUseCase';

export interface RequestProposalRevisionInput {
  proposalId: string;
  feedback: string;
  userId: string;
}

export class RequestProposalRevisionUseCase {
  async execute(input: RequestProposalRevisionInput) {
    // 1. Recuperar la solicitud original y propuesta base
    const [baseProposal] = await db.select().from(changeProposals).where(eq(changeProposals.id, input.proposalId));
    if (!baseProposal) throw new Error(`Proposal not found: ${input.proposalId}`);

    const [req] = await db.select().from(changeRequests).where(eq(changeRequests.id, baseProposal.proposalLineageId));
    if (!req) throw new Error(`Change Request not found: ${baseProposal.proposalLineageId}`);

    // Si el canon ha avanzado, no podemos reciclar perspectivas de manera trivial en este MVP
    // Por ahora asumimos que baseRevisionId sigue vigente para la prueba E2E
    
    // Marcar la propuesta anterior como rechazada
    await db.update(changeProposals)
      .set({ status: 'rejected', rejectionReason: input.feedback })
      .where(eq(changeProposals.id, input.proposalId));

    // 2. Reutilizar perspectivas anteriores
    // Para simplificar, reconstruimos el contexto y consolidamos desde la DB
    const buildContext = new BuildNarrativeContextUseCase();
    const narrativeContext = await buildContext.execute({ changeRequestId: req.id });

    // Modificamos el narrativeContext inyectando el feedback del usuario 
    // (idealmente esto debería ir al prompt de Showrunner directamente)
    const amendedContext = `${narrativeContext}\n\nFEEDBACK DEL USUARIO PARA NUEVA VERSIÓN:\n"${input.feedback}"`;

    const consolidator = new MechanicalPerspectiveConsolidator();
    const items = await db.select().from(impactItems).where(eq(impactItems.reportId, baseProposal.reportId));
    
    // Obtenemos los perspectives brutos reconstruyendolos de impactItems (o de agentRuns si los guardamos).
    // Para el MVP, pasamos un array vacío y el consolidador usa los items de DB.
    const consolidated = consolidator.execute({
      impactReport: { id: baseProposal.reportId, items },
      perspectives: [] 
    });

    // 3. Crear showrunnerRun nuevo
    const runShowrunner = new RunShowrunnerUseCase();
    const { showrunnerRunId, result: showrunnerResult } = await runShowrunner.execute({
      changeRequestId: req.id,
      reportId: baseProposal.reportId,
      narrativeContext: amendedContext,
      consolidated
    });

    // 4. Compilar propuesta vinculada a la anterior
    // Calculamos el nuevo número de versión
    const [latestProposal] = await db.select()
      .from(changeProposals)
      .where(eq(changeProposals.proposalLineageId, req.id))
      .orderBy(desc(changeProposals.proposalVersion))
      .limit(1);
    
    const nextVersion = (latestProposal?.proposalVersion || 1) + 1;

    const compileOps = new CompileProposalOperationsUseCase();
    const newProposal = await compileOps.execute({
      changeRequestId: req.id,
      reportId: baseProposal.reportId,
      showrunnerRunId,
      showrunnerResult
    });

    // Actualizamos supersedes y version
    await db.update(changeProposals)
      .set({ 
        supersedesProposalId: input.proposalId,
        proposalVersion: nextVersion 
      })
      .where(eq(changeProposals.id, newProposal.id));

    return {
      ...newProposal,
      changes: showrunnerResult.proposedChanges
    };
  }
}
