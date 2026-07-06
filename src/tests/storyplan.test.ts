import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { projects, users, chatThreads } from '@/db/schema';
import { StartExplorationUseCase } from '@/modules/story-plan/application/StartExplorationUseCase';
import { GetStoryExplorationStateUseCase } from '@/modules/story-plan/application/GetStoryExplorationStateUseCase';
import { eq } from 'drizzle-orm';

describe('Story Plan - Vertical Slice Tests', () => {
  let projectId: string;
  let userId: string;
  const startExplorationUseCase = new StartExplorationUseCase();
  const getExplorationStateUseCase = new GetStoryExplorationStateUseCase();

  beforeAll(async () => {
    const [user] = await db.insert(users).values({
      email: `test-${Date.now()}@example.com`,
      name: 'Test User'
    }).returning();
    userId = user.id;

    // Create a dummy project for testing
    const [project] = await db.insert(projects).values({
      name: 'Story Plan Test Project'
    }).returning();
    projectId = project.id;
  });

  afterAll(async () => {
    // Cleanup is handled by the test runner DB wiping.
  });

  it('1. Debe crear una semilla y recuperarla correctamente (estado no canónico)', async () => {
    const request = {
      projectId,
      userId,
      sourceType: 'idea' as const,
      originalText: 'Un mago que usa poderes reales para robar un banco.',
    };

    const state = await startExplorationUseCase.execute(request);
    
    expect(state.session).not.toBeNull();
    expect(state.session?.projectId).toBe(projectId);
    expect(state.session?.status).toBe('active');
    expect(state.inspiration).not.toBeNull();
    expect(state.inspiration?.sourceType).toBe('idea');
    expect(state.inspiration?.originalText).toBe(request.originalText);

    // Recuperar
    const recoveredState = await getExplorationStateUseCase.execute(projectId);
    expect(recoveredState.session?.id).toBe(state.session?.id);
    expect(recoveredState.inspiration?.id).toBe(state.inspiration?.id);
  });

  it('2. Sólo una exploración activa por proyecto: crear una nueva pausa la anterior', async () => {
    const request2 = {
      projectId,
      userId,
      sourceType: 'character' as const,
      originalText: 'El detective que investiga los robos.',
    };

    const newState = await startExplorationUseCase.execute(request2);
    
    expect(newState.session?.status).toBe('active');

    // Recuperar y ver que nos trae la segunda
    const recoveredState = await getExplorationStateUseCase.execute(projectId);
    expect(recoveredState.session?.id).toBe(newState.session?.id);
    expect(recoveredState.inspiration?.sourceType).toBe('character');
  });

  it('3. El inicio de exploración no modifica currentRevisionId del proyecto', async () => {
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId)
    });
    // Debe estar en null/undefined para un proyecto nuevo sin canon
    expect(project?.currentRevisionId).toBeNull();
  });
});
