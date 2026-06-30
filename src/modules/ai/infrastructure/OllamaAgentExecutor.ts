import { AgentExecutor, AgentTaskRequest, AgentTaskResult } from '../domain/AgentExecutor';

export class OllamaAgentExecutor implements AgentExecutor {
  private baseUrl: string;
  private defaultTimeoutMs: number;

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    this.defaultTimeoutMs = parseInt(process.env.AI_TIMEOUT_MS || '120000', 10);
  }

  async executeTask(request: AgentTaskRequest): Promise<AgentTaskResult> {
    const startTime = Date.now();
    const timeoutMs = request.timeoutMs || this.defaultTimeoutMs;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const payload = {
      model: request.effectiveModel || 'llama3:8b', // Should be populated by coordinator
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt }
      ],
      stream: false,
      format: request.jsonSchema // Ollama supports passing JSON schema in format
    };

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = await response.json();
      const rawText = data.message?.content || '';

      // Basic JSON validation since Ollama guarantees schema structure when format is passed
      let normalizedResponse;
      let validationStatus: 'success' | 'error' = 'error';
      let errorCode: string | undefined;

      try {
        normalizedResponse = JSON.parse(rawText);
        validationStatus = 'success';
      } catch (e) {
        errorCode = 'JSON_PARSE_ERROR';
      }

      return {
        rawResponse: rawText,
        normalizedResponse,
        validationStatus,
        durationMs: Date.now() - startTime,
        errorCode,
        model: request.effectiveModel || 'unknown',
        provider: 'ollama',
      };

    } catch (error: any) {
      clearTimeout(timeoutId);
      return {
        rawResponse: '',
        normalizedResponse: null,
        validationStatus: 'error',
        durationMs: Date.now() - startTime,
        errorCode: error.name === 'AbortError' ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
        model: request.effectiveModel || 'unknown',
        provider: 'ollama',
      };
    }
  }
}
