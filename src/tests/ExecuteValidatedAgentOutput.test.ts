import { ExecuteValidatedAgentOutput } from '../modules/ai/application/ExecuteValidatedAgentOutput';
import { z } from 'zod';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../../db', () => ({
  db: {
    insert: vi.fn().mockReturnValue({ values: vi.fn().mockResolvedValue({}) })
  }
}));

describe('ExecuteValidatedAgentOutput', () => {
  let runner: ExecuteValidatedAgentOutput;
  let mockExecutor: any;
  let mockPublisher: any;

  beforeEach(() => {
    runner = new ExecuteValidatedAgentOutput();
    // Use jest mocks if in jest environment, otherwise manual mocks
    mockPublisher = {
      publish: vi.fn().mockResolvedValue(undefined)
    };
  });

  const TestSchema = z.object({
    name: z.string(),
    age: z.number(),
  }).strict();

  const mockOptions = (executorMock: any) => ({
    executor: executorMock,
    request: {
      agentId: 'test-agent',
      sessionKey: 'test-session',
      input: 'hello',
      expectJson: true,
    },
    schema: TestSchema,
    contractName: 'TestContract',
    contractVersion: '1.0',
    agentRunId: 'run-123',
    projectId: 'proj-123',
    userId: 'user-123',
    publisher: mockPublisher,
  });

  it('extracts JSON successfully from code fences', () => {
    const rawOutput = '```json\n{"name": "test", "age": 20}\n```';
    const result = runner['extractJson'](rawOutput);
    expect(result.jsonStr).toContain('{"name": "test", "age": 20}');
    expect(result.error).toBeUndefined();
  });

  it('extracts JSON when there is text before and after', () => {
    const rawOutput = 'Here is the JSON you requested: {"name": "test", "age": 20} Have a nice day!';
    const result = runner['extractJson'](rawOutput);
    expect(result.jsonStr).toBe('{"name": "test", "age": 20}');
    expect(result.error).toBeUndefined();
  });

  it('returns valid object immediately on first success', async () => {
    mockExecutor = {
      execute: vi.fn().mockResolvedValue({
        rawOutput: '{"name": "test", "age": 30}',
        model: 'test-model',
        durationMs: 100
      })
    };

    const result = await runner.execute(mockOptions(mockExecutor));
    expect(result).toEqual({ name: 'test', age: 30 });
    expect(mockExecutor.execute).toHaveBeenCalledTimes(1);
    expect(mockPublisher.publish).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'agent_output_repair_started' }),
      expect.anything()
    );
  });

  it('retries when required field is missing and succeeds on second attempt', async () => {
    mockExecutor = {
      execute: vi.fn()
        .mockResolvedValueOnce({ rawOutput: '{"name": "test"}', model: 'test', durationMs: 100 }) // missing age
        .mockResolvedValueOnce({ rawOutput: '{"name": "test", "age": 25}', model: 'test', durationMs: 100 })
    };

    const result = await runner.execute(mockOptions(mockExecutor));
    expect(result).toEqual({ name: 'test', age: 25 });
    expect(mockExecutor.execute).toHaveBeenCalledTimes(2);
    expect(mockPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'agent_output_validation_failed' }),
      expect.anything()
    );
    expect(mockPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'agent_output_repair_started' }),
      expect.anything()
    );
    expect(mockPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'agent_output_repair_succeeded' }),
      expect.anything()
    );
  });

  it('retries when extra keys are present (strict schema)', async () => {
    mockExecutor = {
      execute: vi.fn()
        .mockResolvedValueOnce({ rawOutput: '{"name": "test", "age": 20, "extra": "invalid"}', model: 'test', durationMs: 100 }) 
        .mockResolvedValueOnce({ rawOutput: '{"name": "test", "age": 20}', model: 'test', durationMs: 100 })
    };

    const result = await runner.execute(mockOptions(mockExecutor));
    expect(result).toEqual({ name: 'test', age: 20 });
    expect(mockExecutor.execute).toHaveBeenCalledTimes(2);
  });

  it('fails permanently after max retries (3 calls total)', async () => {
    mockExecutor = {
      execute: vi.fn().mockResolvedValue({ rawOutput: '{"name": "test"}', model: 'test', durationMs: 100 }) 
    };

    await expect(runner.execute(mockOptions(mockExecutor))).rejects.toThrow(/Validation failed permanently after 3 attempts/);
    expect(mockExecutor.execute).toHaveBeenCalledTimes(3);
    
    expect(mockPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'agent_output_repair_failed' }),
      expect.anything()
    );
  });

  it('runs semantic validation and repairs if it fails', async () => {
    mockExecutor = {
      execute: vi.fn()
        .mockResolvedValueOnce({ rawOutput: '{"name": "hacker", "age": 20}', model: 'test', durationMs: 100 }) 
        .mockResolvedValueOnce({ rawOutput: '{"name": "validUser", "age": 20}', model: 'test', durationMs: 100 })
    };

    const semanticValidator = async (data: any) => {
      if (data.name === 'hacker') return [{ path: 'name', message: 'Name cannot be hacker' }];
      return [];
    };

    const options = { ...mockOptions(mockExecutor), semanticValidator };
    
    const result = await runner.execute(options);
    expect(result).toEqual({ name: 'validUser', age: 20 });
    expect(mockExecutor.execute).toHaveBeenCalledTimes(2);
  });
});
