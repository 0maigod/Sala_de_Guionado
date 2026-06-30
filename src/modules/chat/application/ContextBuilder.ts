import crypto from 'crypto';

export interface BuildContextParams {
  projectId: string;
  baseRevisionId: string;
  recentMessages: { role: string; content: string }[];
  openSceneId?: string;
  mentionedEntityIds?: string[];
}

export interface ChatContext {
  projectId: string;
  baseRevisionId: string;
  recentMessages: { role: string; content: string }[];
  sceneContext?: any;
  entityContext?: any;
  factContext?: any;
  contextHash: string;
  metadata: {
    usedEntityIds: string[];
    usedFactIds: string[];
  };
}

export class ContextBuilder {
  async build(params: BuildContextParams): Promise<ChatContext> {
    const { projectId, baseRevisionId, recentMessages, openSceneId, mentionedEntityIds } = params;
    
    let sceneContext = null;
    if (openSceneId) {
      sceneContext = { id: openSceneId };
    }

    const usedEntityIds: string[] = [];
    const usedFactIds: string[] = [];
    let entityContext: any[] = [];

    if (mentionedEntityIds && mentionedEntityIds.length > 0) {
      const idsToFetch = mentionedEntityIds.slice(0, 5);
      for (const id of idsToFetch) {
        usedEntityIds.push(id);
      }
      entityContext = idsToFetch;
    }

    const hashPayload = JSON.stringify({
      baseRevisionId,
      sceneId: openSceneId,
      entities: usedEntityIds,
      messages: recentMessages.map(m => m.content).join('|')
    });
    const contextHash = crypto.createHash('sha256').update(hashPayload).digest('hex');

    return {
      projectId,
      baseRevisionId,
      recentMessages,
      sceneContext,
      entityContext,
      contextHash,
      metadata: {
        usedEntityIds,
        usedFactIds
      }
    };
  }
}
