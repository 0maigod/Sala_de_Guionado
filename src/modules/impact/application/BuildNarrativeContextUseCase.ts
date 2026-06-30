import { db } from '@/db';
import { changeRequests, scenes, sceneVersions } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export class BuildNarrativeContextUseCase {
  async execute(params: { changeRequestId: string }) {
    const [req] = await db.select().from(changeRequests).where(eq(changeRequests.id, params.changeRequestId));
    if (!req) throw new Error('ChangeRequest not found');

    const allScenes = await db.select().from(scenes).where(eq(scenes.projectId, req.projectId));
    let narrativeContext = 'CANON ACTUAL:\n';
    
    for (const sc of allScenes) {
      // In a robust implementation, we would query versions that match the baseRevisionId.
      // For the MVP, we just grab the most recently inserted version for the scene.
      const [ver] = await db.select().from(sceneVersions)
        .where(eq(sceneVersions.sceneId, sc.id))
        .orderBy(desc(sceneVersions.id))
        .limit(1); 
      
      if (ver) {
        narrativeContext += `Escena: ${sc.sceneCode} - ${ver.heading}\nResumen: ${ver.summary}\n\n`;
      }
    }
    return narrativeContext;
  }
}
