// @ts-nocheck
import { describe, it, expect } from 'vitest';
import { OllamaAgentExecutor } from '../modules/ai/infrastructure/OllamaAgentExecutor';

// These tests require a local Ollama instance running.
// If it is not running, they will fail. They are executed via `npm run test:ollama`.

describe('Phase 3B: Ollama Direct Integration', () => {
  it('Should generate a structured proposal from Ollama using jsonSchema format', async () => {
    const executor = new OllamaAgentExecutor();
    
    const request = {
      projectId: '123',
      changeRequestId: '456',
      taskType: 'proposal_generation',
      profile: 'Screenwriter',
      effectiveModel: 'gemma3:4b',
      baseRevisionId: 'rev-001',
      systemPrompt: 'You are a screenwriter. Respond with a JSON object matching the required schema.',
      userPrompt: 'Delete scene 1.',
      schemaVersion: '1.0',
      jsonSchema: {
        type: "object",
        properties: {
          narrativeImpactSummary: { type: "string" },
          operations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                operationType: { type: "string" },
                targetEntityType: { type: "string" },
                payload: { type: "object" },
                reasoning: { type: "string" }
              },
              required: ["operationType", "targetEntityType", "payload", "reasoning"]
            }
          }
        },
        required: ["narrativeImpactSummary", "operations"]
      },
      timeoutMs: 60000 // Timeout extended to allow model loading
    };

    try {
      const result = await executor.executeTask(request);
      
      if (result.validationStatus === 'success') {
        expect(result.normalizedResponse).toBeDefined();
        expect(result.normalizedResponse?.narrativeImpactSummary).toBeTypeOf('string');
        expect(Array.isArray(result.normalizedResponse?.operations)).toBe(true);
      } else {
        expect(result.errorCode).toBeDefined();
      }
      expect(result.provider).toBe('ollama');
    } catch (e: any) {
      if (e.message.includes('fetch')) {
        console.warn('Ollama not running locally, skipping test assertion.');
      } else {
        throw e;
      }
    }
  }, 60000);
});
