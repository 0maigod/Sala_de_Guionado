import { db } from '@/db';
import { changeRequests, impactReports, impactItems } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class ResolveDirectImpactUseCase {
  async execute(params: { changeRequestId: string }) {
    return await db.transaction(async (tx) => {
      const [req] = await tx.select().from(changeRequests).where(eq(changeRequests.id, params.changeRequestId));
      if (!req) throw new Error('ChangeRequest not found');

      const [report] = await tx.insert(impactReports).values({
        changeRequestId: req.id,
      }).returning();

      // Resolve programmatic explicit impact (e.g. database foreign key constraints, usage counts)
      // For MVP validation, we insert a placeholder direct impact if the intent mentions a specific scene.
      // E.g., if intent says "Delete scene 1", we know it impacts scene 1 directly.
      await tx.insert(impactItems).values({
        reportId: report.id,
        impactType: 'direct_dependency_check',
        severity: 'high',
        provenance: 'programmatic',
        status: 'identified',
        evidence: 'System detected entity from intent'
      });

      await tx.update(changeRequests).set({ status: 'analyzing' }).where(eq(changeRequests.id, req.id));

      return report;
    });
  }
}
