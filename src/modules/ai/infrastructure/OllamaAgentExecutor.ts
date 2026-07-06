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
      model: request.effectiveModel || process.env.OLLAMA_DEFAULT_MODEL || 'gemma4:12b', // fallback to an existing local model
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
        throw new Error(`Ollama API error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      const rawText = data.message?.content || '';

      // Basic JSON validation since Ollama guarantees schema structure when format is passed
      let normalizedResponse = null;
      let validationStatus: 'success' | 'error' = 'success';
      let errorCode: string | undefined;

      if (request.jsonSchema) {
        try {
          normalizedResponse = JSON.parse(rawText);
        } catch (e) {
          validationStatus = 'error';
          errorCode = 'JSON_PARSE_ERROR';
        }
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
      
      let errorCode = 'NETWORK_ERROR';
      if (error.name === 'AbortError') errorCode = 'TIMEOUT_ERROR';
      else if (error.message?.includes('404')) errorCode = 'MODEL_NOT_FOUND';

      return {
        rawResponse: '',
        normalizedResponse: null,
        validationStatus: 'error',
        durationMs: Date.now() - startTime,
        errorCode,
        model: request.effectiveModel || 'unknown',
        provider: 'ollama',
      };
    }
  }
}
