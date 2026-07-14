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
  expectJson?: boolean;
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
        '--agent', request.agentId.toLowerCase(),
        '--session-key', request.sessionKey,
        '--message', message,
        '--timeout', '600'
      ];
      if (request.expectJson) {
        args.push('--json');
      }

      // 4. Ejecutar localmente sin depender del gateway remoto
      const env = {
        ...process.env,
        OPENCLAW_REQUIRE_GATEWAY: 'false'
      };

      const { spawn } = require('child_process');
      const fs = require('fs');
      const crypto = require('crypto');
      const outPath = `/tmp/openclaw_out_${crypto.randomUUID()}.json`;
      const errPath = `/tmp/openclaw_err_${crypto.randomUUID()}.txt`;

      return new Promise((resolve, reject) => {
        let timer: any = null;
        let child: any = null;
        
        try {
          const outFd = fs.openSync(outPath, 'w');
          const errFd = fs.openSync(errPath, 'w');

          child = spawn('/opt/homebrew/bin/openclaw', args, { 
            env,
            stdio: ['ignore', outFd, errFd]
          });

          if (request.timeoutMs) {
            timer = setTimeout(() => {
              child.kill('SIGTERM');
              reject(new Error(`Timeout of ${request.timeoutMs}ms exceeded`));
            }, request.timeoutMs);
          }

          if (request.signal) {
            request.signal.addEventListener('abort', () => {
              child.kill('SIGTERM');
              reject(new Error('Aborted'));
            });
          }

          child.on('close', (code: number) => {
            if (timer) clearTimeout(timer);
            
            let stdout = '';
            let stderr = '';
            try { stdout = fs.readFileSync(outPath, 'utf8'); } catch(e){}
            try { stderr = fs.readFileSync(errPath, 'utf8'); } catch(e){}

            const debugId = crypto.randomUUID();
            const debugData = `--- ARGS ---\n${JSON.stringify(args, null, 2)}\n--- CODE ---\n${code}\n--- STDOUT ---\n${stdout}\n--- STDERR ---\n${stderr}`;
            try { require('fs').writeFileSync(`/tmp/openclaw_debug_${debugId}.txt`, debugData); } catch(e){}

            if (code !== 0) {
              reject(new Error(`OpenClaw exited with code ${code}. Stderr: ${stderr}`));
              return;
            }

            if (!stdout.trim()) {
               reject(new Error(`OpenClaw exited with code 0 but stdout was empty. Stderr: ${stderr}\nDebug Log: /tmp/openclaw_debug_${debugId}.txt`));
               return;
            }

            resolve(stdout);
          });
          
          child.on('error', (err: Error) => {
            if (timer) clearTimeout(timer);
            reject(err);
          });
        } catch (e) {
          reject(e);
        }
      }).then((stdout: any) => {
        const outputStr = (stdout as string).trim();
        
        if (!request.expectJson) {
          return {
            rawOutput: outputStr,
            durationMs: Date.now() - startTime,
            model: 'unknown',
            provider: 'openclaw',
            agentId: request.agentId,
            workspace: '',
          };
        }

        let envelope: any;
        try {
          envelope = JSON.parse(outputStr);
        } catch (err: any) {
          require('fs').writeFileSync('last_failed_prompt.txt', message);
          require('fs').writeFileSync('last_failed_stdout.txt', outputStr || '');
          throw new Error(`Failed to parse OpenClaw JSON envelope: ${err.message}. Raw output: ${outputStr.substring(0, 100)}...`);
        }

        // 6. Rechazar fallbacks embebidos
        if (envelope.result?.meta?.transport === 'embedded' || envelope.result?.meta?.fallbackFrom === 'gateway') {
          throw new Error('OpenClaw fallback execution detected and rejected. Expected pure Gateway execution.');
        }

        const payloads = envelope.result?.payloads || [];
        const responseText = payloads.map((p: any) => p.text).join('\n') || '';
        
        return {
          rawOutput: responseText,
          durationMs: Date.now() - startTime,
          model: envelope.result?.meta?.agentMeta?.model || 'unknown',
          provider: 'openclaw',
          agentId: request.agentId,
          workspace: envelope.result?.meta?.systemPromptReport?.workspaceDir || '',
        };
      }).catch((error: any) => {
        console.error(`[OpenClawAgentExecutor] Execution failed: ${error}`);
        throw error;
      });
    } catch (error: any) {
      console.error(`[OpenClawAgentExecutor] Execution setup failed: ${error}`);
      throw error;
    }
  }
}
