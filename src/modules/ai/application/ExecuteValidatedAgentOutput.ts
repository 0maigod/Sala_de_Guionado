import { ZodSchema, ZodError } from 'zod';
import { db } from '../../../db';
import { agentRunAttempts } from '../../../db/schema/impact';
import { OpenClawAgentExecutionRequest, OpenClawAgentExecutionResult } from '../infrastructure/OpenClawAgentExecutor';
import { WorkflowEventPublisher } from './WorkflowEventPublisher';
import { randomUUID } from 'crypto';

export interface SemanticValidationError {
  path: string;
  message: string;
}

export type SemanticValidationFn<T> = (data: T) => Promise<SemanticValidationError[]>;

export interface ExecutionOptions<T> {
  executor: { execute: (req: OpenClawAgentExecutionRequest) => Promise<OpenClawAgentExecutionResult> };
  request: OpenClawAgentExecutionRequest;
  schema: ZodSchema<T>;
  contractName: string;
  contractVersion: string;
  agentRunId: string;
  projectId: string;
  userId: string;
  perspectiveSessionId?: string;
  semanticValidator?: SemanticValidationFn<T>;
  publisher: WorkflowEventPublisher;
}

export class ExecuteValidatedAgentOutput {
  private MAX_REPAIR_ATTEMPTS = 2;

  private extractJson(rawOutput: string): { jsonStr: string; error?: string } {
    const trimmed = rawOutput.trim();
    
    // Si no tiene llaves, claramente no es JSON
    if (!trimmed.includes('{') && !trimmed.includes('[')) {
      return { jsonStr: '', error: 'No JSON object found in output' };
    }

    let candidate = trimmed;
    // Eliminar code fences exteriores (ej. ```json ... ```)
    const match = candidate.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match) {
      candidate = match[1].trim();
    } else {
      // Extracción segura del primer objeto JSON balanceado
      const firstBrace = candidate.indexOf('{');
      const firstBracket = candidate.indexOf('[');
      let startIndex = -1;
      
      if (firstBrace !== -1 && firstBracket !== -1) {
        startIndex = Math.min(firstBrace, firstBracket);
      } else if (firstBrace !== -1) {
        startIndex = firstBrace;
      } else if (firstBracket !== -1) {
        startIndex = firstBracket;
      }
      
      if (startIndex !== -1) {
        candidate = candidate.substring(startIndex);
        // Simple balance check to extract the first complete object (rudimentary for LLM outputs)
        let balance = 0;
        let isString = false;
        let escapeNext = false;
        let endIndex = -1;
        
        for (let i = 0; i < candidate.length; i++) {
          const char = candidate[i];
          
          if (escapeNext) {
            escapeNext = false;
            continue;
          }
          
          if (char === '\\') {
            escapeNext = true;
            continue;
          }
          
          if (char === '"') {
            isString = !isString;
            continue;
          }
          
          if (!isString) {
            if (char === '{' || char === '[') balance++;
            else if (char === '}' || char === ']') balance--;
            
            if (balance === 0) {
              endIndex = i;
              break;
            }
          }
        }
        
        if (endIndex !== -1) {
          candidate = candidate.substring(0, endIndex + 1);
        }
      }
    }

    return { jsonStr: candidate };
  }

  async execute<T>(options: ExecutionOptions<T>): Promise<T> {
    const { 
      executor, request, schema, contractName, contractVersion, 
      agentRunId, projectId, userId, perspectiveSessionId, semanticValidator, publisher 
    } = options;

    let currentInput = request.input;
    let attemptType = 'initial';

    for (let attempt = 1; attempt <= 1 + this.MAX_REPAIR_ATTEMPTS; attempt++) {
      if (request.signal?.aborted) {
        throw new Error('Execution aborted');
      }

      const isRepair = attempt > 1;
      const attemptSessionKey = `agent:${request.agentId}:${isRepair ? 'repair' : 'initial'}:${agentRunId}:${attempt}`;
      
      if (isRepair) {
        await publisher.publish({
          type: 'agent_output_repair_started',
          projectId,
          userId,
          perspectiveSessionId,
          timestamp: new Date().toISOString(),
          status: 'running',
          details: { message: `Attempt ${attempt - 1} of ${this.MAX_REPAIR_ATTEMPTS}` }
        }, true);
      }

      const executionReq: OpenClawAgentExecutionRequest = {
        ...request,
        input: currentInput,
        sessionKey: attemptSessionKey,
        expectJson: true, // We always expect JSON for these validations
      };

      let result: OpenClawAgentExecutionResult;
      try {
        result = await executor.execute(executionReq);
      } catch (err: any) {
        // D. Timeout/cancellation/executor error
        await this.auditAttempt({
          agentRunId, attemptNumber: attempt, attemptType,
          sessionKey: attemptSessionKey, model: 'unknown',
          rawOutput: err.message, validationErrors: [{ path: 'executor', message: err.message }],
          validationStatus: 'failed', durationMs: 0, contractVersion
        });
        throw err;
      }

      const { rawOutput, model, durationMs } = result;
      let parsedData: any;
      let validationErrors: SemanticValidationError[] = [];
      let errorCategory: 'Parse' | 'Zod' | 'Semantic' | null = null;

      // A. Parse/extraction error
      const { jsonStr, error: extractError } = this.extractJson(rawOutput);
      if (extractError) {
        errorCategory = 'Parse';
        validationErrors.push({ path: 'root', message: extractError });
      } else {
        try {
          parsedData = JSON.parse(jsonStr);
        } catch (err: any) {
          errorCategory = 'Parse';
          validationErrors.push({ path: 'root', message: `Invalid JSON syntax: ${err.message}` });
        }
      }

      // B. Zod structural validation error
      if (!errorCategory) {
        const zodResult = schema.safeParse(parsedData);
        if (!zodResult.success) {
          errorCategory = 'Zod';
          validationErrors = zodResult.error.issues.map(e => ({
            path: e.path.join('.'),
            message: e.message
          }));
        } else {
          parsedData = zodResult.data; // Use strict parsed data
        }
      }

      // C. Semantic/domain validation error
      if (!errorCategory && semanticValidator) {
        const semanticErrors = await semanticValidator(parsedData);
        if (semanticErrors.length > 0) {
          errorCategory = 'Semantic';
          validationErrors = semanticErrors;
        }
      }

      const success = !errorCategory;

      // Guardar auditoría del intento
      await this.auditAttempt({
        agentRunId, attemptNumber: attempt, attemptType,
        sessionKey: attemptSessionKey, model, rawOutput,
        validationErrors: success ? null : validationErrors,
        validationStatus: success ? 'success' : 'failed',
        durationMs, contractVersion
      });

      if (success) {
        if (isRepair) {
          await publisher.publish({
            type: 'agent_output_repair_succeeded',
            projectId, userId, perspectiveSessionId,
            timestamp: new Date().toISOString(),
            status: 'completed'
          }, true);
        }
        return parsedData as T;
      }

      // Emitir evento de fallo de validación
      await publisher.publish({
        type: 'agent_output_validation_failed',
        projectId, userId, perspectiveSessionId,
        timestamp: new Date().toISOString(),
        status: 'failed',
        details: { message: `${errorCategory} error in attempt ${attempt}` }
      }, true);

      // Si fallamos y ya agotamos intentos, lanzar error final
      if (attempt === 1 + this.MAX_REPAIR_ATTEMPTS) {
        if (isRepair) {
          await publisher.publish({
            type: 'agent_output_repair_failed',
            projectId, userId, perspectiveSessionId,
            timestamp: new Date().toISOString(),
            status: 'failed',
            details: { message: `Repair attempt ${attempt} failed` }
          }, true);
        }
        throw new Error(`Validation failed permanently after ${attempt} attempts. Category: ${errorCategory}. Errors: ${JSON.stringify(validationErrors)}`);
      }

      // Preparar prompt de reparación para el siguiente intento
      attemptType = 'repair';
      currentInput = this.buildRepairPrompt(
        contractName, 
        contractVersion, 
        validationErrors, 
        rawOutput
      );
    }

    throw new Error('Unexpected exit from repair loop');
  }

  private buildRepairPrompt(
    contractName: string, 
    contractVersion: string, 
    errors: SemanticValidationError[], 
    rawOutput: string
  ): string {
    return `YOUR PREVIOUS RESPONSE FAILED VALIDATION.
DO NOT RE-EVALUATE THE REQUEST. DO NOT MODIFY YOUR NARRATIVE DECISIONS OR ADD NEW IDEAS.
REPAIR ONLY THE STRUCTURE AND REFERENCES INDICATED BELOW.
YOU MUST RETURN STRICT, VALID JSON ONLY.

Contract: ${contractName} (v${contractVersion})

Structured Validation Errors:
${JSON.stringify(errors, null, 2)}

Your Previous Raw Output (that failed):
\`\`\`
${rawOutput}
\`\`\`
`;
  }

  private async auditAttempt(data: {
    agentRunId: string; attemptNumber: number; attemptType: string;
    sessionKey: string; model: string; rawOutput: string;
    validationErrors: any; validationStatus: string;
    durationMs: number; contractVersion: string;
  }) {
    try {
      await db.insert(agentRunAttempts).values({
        id: randomUUID(),
        agentRunId: data.agentRunId,
        attemptNumber: data.attemptNumber,
        attemptType: data.attemptType,
        sessionKey: data.sessionKey,
        model: data.model,
        rawOutput: data.rawOutput,
        validationErrors: data.validationErrors,
        validationStatus: data.validationStatus,
        durationMs: data.durationMs,
        contractVersion: data.contractVersion,
      });
    } catch (e) {
      console.error('Failed to save agent_run_attempts audit:', e);
    }
  }
}
