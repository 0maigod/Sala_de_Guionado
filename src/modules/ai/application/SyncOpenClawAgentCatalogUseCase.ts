import { db } from '@/db';
import { externalAgentConnections } from '@/db/schema/agents';
import { OpenClawExternalAgentCatalog } from '../infrastructure/OpenClawExternalAgentCatalog';
import { eq, and, notInArray } from 'drizzle-orm';

export interface AgentCatalogSyncResult {
  discovered: number;
  created: number;
  updated: number;
  unavailable: number;
  errors: any[];
}

export class SyncOpenClawAgentCatalogUseCase {
  async execute(): Promise<AgentCatalogSyncResult> {
    const catalog = new OpenClawExternalAgentCatalog();
    const result: AgentCatalogSyncResult = {
      discovered: 0,
      created: 0,
      updated: 0,
      unavailable: 0,
      errors: [],
    };

    try {
      const agents = await catalog.listAvailableAgents();
      result.discovered = agents.length;

      const discoveredIds: string[] = [];

      for (const agent of agents) {
        discoveredIds.push(agent.externalAgentId);
        
        const existing = await db.select().from(externalAgentConnections)
          .where(
            and(
              eq(externalAgentConnections.provider, 'openclaw'),
              eq(externalAgentConnections.externalAgentId, agent.externalAgentId)
            )
          ).limit(1);

        if (existing.length === 0) {
          await db.insert(externalAgentConnections).values({
            provider: 'openclaw',
            externalAgentId: agent.externalAgentId,
            displayNameSnapshot: agent.displayName,
            workspaceIdSnapshot: agent.workspaceId || null,
            modelSnapshot: agent.model || null,
            status: 'available',
            metadataJson: agent.metadata || null,
            firstDiscoveredAt: new Date(),
            lastSeenAt: new Date(),
            lastSyncedAt: new Date(),
          });
          result.created++;
        } else {
          await db.update(externalAgentConnections).set({
            displayNameSnapshot: agent.displayName,
            workspaceIdSnapshot: agent.workspaceId || null,
            modelSnapshot: agent.model || null,
            status: 'available',
            metadataJson: agent.metadata || null,
            lastSeenAt: new Date(),
            lastSyncedAt: new Date(),
          }).where(eq(externalAgentConnections.id, existing[0].id));
          result.updated++;
        }
      }

      // Mark unlisted agents as unavailable
      const now = new Date();
      let unavailableQuery = db.update(externalAgentConnections).set({
        status: 'unavailable',
        lastSyncedAt: now,
      }).where(eq(externalAgentConnections.provider, 'openclaw'));

      if (discoveredIds.length > 0) {
        unavailableQuery = db.update(externalAgentConnections).set({
          status: 'unavailable',
          lastSyncedAt: now,
        }).where(
          and(
            eq(externalAgentConnections.provider, 'openclaw'),
            notInArray(externalAgentConnections.externalAgentId, discoveredIds)
          )
        );
      }

      const updatedToUnavailable = await unavailableQuery.returning();
      result.unavailable = updatedToUnavailable.length;

    } catch (error: any) {
      result.errors.push({
        type: 'sync_failed',
        message: error.message
      });
    }

    return result;
  }
}
