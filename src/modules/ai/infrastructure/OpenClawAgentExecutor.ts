import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface OpenClawAgentExecutionRequest {
  agentId: string;
  sessionKey: string;
  input: string;
  systemPrompt?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface OpenClawAgentExecutionResult {
  rawOutput: string;
  validatedOutput?: any;
  durationMs: number;
  model: string;
  provider: string;
  agentId: string;
  workspace: string;
  externalRunId?: string;
  externalSessionId?: string;
}

export class OpenClawAgentExecutor {
  async execute(request: OpenClawAgentExecutionRequest): Promise<OpenClawAgentExecutionResult> {
    const startTime = Date.now();
    
    // 1. Validar prefijo de sessionKey
    const sessionPrefix = `agent:${request.agentId}:`;
    if (!request.sessionKey.startsWith(sessionPrefix)) {
      throw new Error(`[OpenClawAgentExecutor] sessionKey "${request.sessionKey}" must start with "${sessionPrefix}"`);
    }

    try {
      // 2. Preparar el input
      let message = request.input;
      if (request.systemPrompt) {
        message = `System Instructions: ${request.systemPrompt}\n\nUser Input: ${request.input}`;
      }

      // 3. Preparar argumentos (usando el ejecutable directamente sin shell)
      // Nota: execFile pasa los argumentos de forma segura directamente a execve,
      // evitando los riesgos de inyección de shell.
      const args = [
        'agent',
        '--agent', request.agentId,
        '--session-key', request.sessionKey,
        '--message', message,
        '--json'
      ];

      // 4. Ejecutar con OPENCLAW_REQUIRE_GATEWAY=true
      const env = {
        ...process.env,
        OPENCLAW_REQUIRE_GATEWAY: 'true'
      };

      const { stdout } = await execFileAsync('/opt/homebrew/bin/openclaw', args, {
        env,
        timeout: request.timeoutMs || 300000,
        signal: request.signal,
        maxBuffer: 10 * 1024 * 1024 // 10MB buffer just in case
      });

      // 5. Parsear el envelope de OpenClaw
      const outputStr = stdout.trim();
      let envelope: any;
      try {
        envelope = JSON.parse(outputStr);
      } catch (err: any) {
        throw new Error(`Failed to parse OpenClaw JSON envelope: ${err.message}. Raw output: ${outputStr.substring(0, 100)}...`);
      }

      // 6. Rechazar fallbacks embebidos
      if (envelope.result?.meta?.transport === 'embedded' || envelope.result?.meta?.fallbackFrom === 'gateway') {
        throw new Error('OpenClaw fallback execution detected and rejected. Expected pure Gateway execution.');
      }

      const payloads = envelope.result?.payloads || [];
      const responseText = payloads.map((p: any) => p.text).join('\\n') || '';
      
      // La validación Zod final (SpecialistPerspectivePayloadSchema) ocurrirá
      // en el Use Case que lo llama (RunAssignedSpecialistUseCase), no aquí, 
      // para mantener el executor agnóstico del negocio narrativo.
      
      return {
        rawOutput: responseText,
        durationMs: Date.now() - startTime,
        model: envelope.result?.meta?.agentMeta?.model || 'unknown',
        provider: envelope.result?.meta?.agentMeta?.provider || 'openclaw',
        agentId: envelope.result?.meta?.agentMeta?.agentHarnessId || request.agentId,
        workspace: envelope.result?.meta?.systemPromptReport?.workspaceDir || '',
        externalRunId: envelope.runId,
        externalSessionId: envelope.result?.meta?.agentMeta?.sessionId,
      };

    } catch (error: any) {
      console.error('[OpenClawAgentExecutor] Execution failed:', error);
      throw error;
    }
  }
}
