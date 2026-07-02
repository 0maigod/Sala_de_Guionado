import { OpenClawAgentExecutionRequest, OpenClawAgentExecutionResult, OpenClawAgentExecutor } from './OpenClawAgentExecutor';

export class MockOpenClawAgentExecutor extends OpenClawAgentExecutor {
  async execute(request: OpenClawAgentExecutionRequest): Promise<OpenClawAgentExecutionResult> {
    console.log(`--- [MOCK BYPASS ACTIVATED] Ejecutando simulación para agente: ${request.agentId} ---`);
    
    if (request.agentId === 'vonclo') {
      const inputObj = JSON.parse(request.input);
      const bartisId = inputObj.perspectives?.find((p:any) => p.externalAgentId === 'bartis')?.perspectiveId || 'unknown';
      const contiId = inputObj.perspectives?.find((p:any) => p.externalAgentId === 'conti')?.perspectiveId || 'unknown';
      
      const mockedRawOutput = JSON.stringify({
        editorialDecision: "Reescribir la escena integrando el mensaje instantáneo como motor de la traición y eliminando el anacronismo.",
        rationale: "Ambos especialistas tienen razón. BARTIS identifica correctamente el pico dramático, pero CONTI señala la imposibilidad tecnológica.",
        dispositions: [
          {
            perspectiveId: bartisId,
            status: "adopted",
            reason: "El núcleo dramático de la traición fraternal es esencial."
          },
          {
            perspectiveId: contiId,
            status: "adopted",
            reason: "Se debe corregir el anacronismo del teléfono."
          }
        ],
        preservedTensions: [],
        humanQuestions: [],
        narrativeArtifact: {
          artifactType: "scene",
          title: "ESC-004 Reescrita",
          targetReference: "ESC-004",
          content: "Juan encontró la nota mecanografiada sobre el escritorio. La leyó dos veces antes de escuchar el estruendo. El helicóptero descendía sobre la azotea, no en el callejón."
        },
        proposedChanges: [
          {
            targetType: "scene",
            targetReference: "ESC-004",
            action: "rewrite scene",
            intention: "Cambiar WhatsApp por nota escrita y el aterrizaje a la azotea.",
            rationale: "Resolución de anacronismo e inverosimilitud espacial."
          }
        ]
      });

      return {
        model: 'ollama/gemma4:12b (mocked)',
        provider: 'openclaw',
        rawOutput: mockedRawOutput,
        durationMs: 1500,
        agentId: 'vonclo',
        workspace: '/Users/macroma/.openclaw/workspace-vonclo',
        externalRunId: 'mock-run-id',
        externalSessionId: 'mock-session-id'
      };
    }
    
      const specialistOutput = JSON.stringify({
        summary: `Análisis simulado de ${request.agentId}`,
        findings: ["Hallazgo 1", "Hallazgo 2"],
        risks: ["Riesgo 1"],
        alternatives: ["Sugerencia 1"],
        evidence: [
          { reference: "ESC-001", claim: "Claim 1" }
        ],
        unresolvedQuestions: []
      });

      return {
        model: 'mocked',
        provider: 'openclaw',
        rawOutput: specialistOutput,
        durationMs: 100,
        agentId: request.agentId,
        workspace: `/Users/macroma/.openclaw/workspace-${request.agentId}`
      };
  }
}
