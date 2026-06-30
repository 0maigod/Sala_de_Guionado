import { AgentExecutor, AgentTaskRequest, AgentTaskResult } from '../domain/AgentExecutor';

export class MockAgentExecutor implements AgentExecutor {
  static simulateErrorOnNextCall = false;
  static simulateInvalidJsonOnNextCall = false;
  static simulateDelayMs = 50;
  static overrideResponse: any = null;

  async executeTask(request: AgentTaskRequest): Promise<AgentTaskResult> {
    const startTime = Date.now();

    const latencyMs = process.env.AI_MOCK_LATENCY_MS ? parseInt(process.env.AI_MOCK_LATENCY_MS, 10) : MockAgentExecutor.simulateDelayMs;
    if (latencyMs > 0) {
      await new Promise(resolve => setTimeout(resolve, latencyMs));
    }

    if (MockAgentExecutor.simulateErrorOnNextCall) {
      MockAgentExecutor.simulateErrorOnNextCall = false;
      throw new Error('Simulated network error');
    }

    if (MockAgentExecutor.simulateInvalidJsonOnNextCall) {
      MockAgentExecutor.simulateInvalidJsonOnNextCall = false;
      return {
        rawResponse: "invalid json",
        normalizedResponse: null,
        validationStatus: 'error',
        errorCode: 'json_parse_error',
        durationMs: Date.now() - startTime,
        model: request.effectiveModel || 'mock-model-v1',
        provider: 'mock',
      };
    }

    let defaultResponse: any = {};
    if (request.taskType === 'impact_analysis') {
      defaultResponse = {
        focusArea: request.profile,
        findings: ['No issues found'],
        risks: [],
        suggestions: ['Proceed']
      };
    } else if (request.taskType === 'showrunner_decision') {
      defaultResponse = {
        editorialDecision: 'La sugerencia de cambiar el arma homicida agrega tensión dramática a la escena. Aprobado.',
        dispositions: [
          {
            agentProfile: 'Continuista',
            focusArea: 'Arma del crimen',
            status: 'adopted',
            reasoning: 'El cambio del arma a un candelabro concuerda con el canon del salón principal.'
          }
        ],
        narrativeArtifact: {
          draftId: 'draft-mock-123',
          content: 'EXT. SALÓN PRINCIPAL - NOCHE\n\nEl detective levanta el candelabro pesado. La sangre aún está fresca.',
          metadata: { version: 1 }
        },
        proposedChanges: [{
          targetReference: 'ESC-003',
          targetType: 'scene',
          action: 'rewrite',
          intention: 'Cambiar el arma homicida por un candelabro',
          rationale: 'Para alinear con los hallazgos del continuista y aumentar el drama',
          proposedContent: {
            heading: 'EXT. SALÓN PRINCIPAL - NOCHE',
            body: 'El detective levanta el candelabro pesado. La sangre aún está fresca.'
          }
        }]
      };
    } else if (request.taskType === 'proposal_evaluation') {
      defaultResponse = {
        canon_alignment: { rating: 5, reasoning: 'Great alignment' },
        continuity: { rating: 4, reasoning: 'Minor continuity notes' }
      };
    } else if (request.taskType === 'proposal_generation') {
      defaultResponse = {
        narrativeImpactSummary: 'Proposal generated',
        operations: [
          {
            targetEntityType: 'scene',
            operationType: 'create_scene',
            payload: { heading: 'Mock Scene', position: 1 },
            reasoning: 'Mock rationale'
          }
        ]
      };
    }

    const baseResult = {
      rawResponse: JSON.stringify(MockAgentExecutor.overrideResponse || defaultResponse),
      normalizedResponse: MockAgentExecutor.overrideResponse || defaultResponse,
      validationStatus: 'success' as const,
      durationMs: Date.now() - startTime,
      model: request.effectiveModel || 'mock-model-v1',
      provider: 'mock',
    };

    MockAgentExecutor.overrideResponse = null;
    return baseResult;
  }
}
