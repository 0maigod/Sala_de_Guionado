// @ts-nocheck
import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { RunAssignedSpecialistUseCase } from '../RunAssignedSpecialistUseCase';
import { DirectAgentChatUseCase } from '../DirectAgentChatUseCase';
import { OpenClawAgentExecutor } from '../../infrastructure/OpenClawAgentExecutor';
import { db } from '@/db';

// Mock DB
vi.mock('@/db', () => ({
  db: {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    innerJoin: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn(),
  },
}));

// Mock Executor
vi.mock('../../infrastructure/OpenClawAgentExecutor');

describe('BARTIS End-to-End Pilot Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('RunAssignedSpecialistUseCase (Formal Execution)', () => {
    it('should persist agent_run and specialist_perspective separately when output is valid', async () => {
      const mockAssignment = {
        assignment: { id: 'assign-1', executionRole: 'specialist' },
        connection: { id: 'conn-1', externalAgentId: 'bartis' },
      };
      
      (db.where as Mock).mockResolvedValueOnce([mockAssignment]);
      
      const mockPayload = {
        discipline: 'Drama',
        summary: 'Test',
        findings: [],
        risks: [],
        alternatives: [],
        evidence: [],
        unresolvedQuestions: []
      };

      (OpenClawAgentExecutor.prototype.execute as Mock).mockResolvedValueOnce({
        rawOutput: JSON.stringify(mockPayload),
        durationMs: 100,
        model: 'test-model',
        provider: 'openclaw',
        agentId: 'bartis'
      });

      const useCase = new RunAssignedSpecialistUseCase();
      const result = await useCase.execute({
        assignmentId: 'assign-1',
        projectId: 'proj-1',
        userId: 'test-user-id',
        baseRevisionId: 'rev-1',
        changeRequestId: 'req-1',
        input: 'Do something'
      });

      expect(result.payload).toEqual(mockPayload);
      
      // Should insert into agentRuns and specialistPerspectives
      expect(db.insert).toHaveBeenCalledTimes(2);
      
      // Ensure sessionKey has correct prefix
      const execCall = (OpenClawAgentExecutor.prototype.execute as Mock).mock.calls[0][0];
      expect(execCall.sessionKey).toMatch(/^agent:bartis:perspective:/);
    });

    it('should fail and NOT persist perspective when output is invalid', async () => {
      const mockAssignment = {
        assignment: { id: 'assign-1', executionRole: 'specialist' },
        connection: { id: 'conn-1', externalAgentId: 'bartis' },
      };
      
      (db.where as Mock).mockResolvedValueOnce([mockAssignment]);

      (OpenClawAgentExecutor.prototype.execute as Mock).mockResolvedValueOnce({
        rawOutput: '{"invalid": "schema"}', // Missing fields
        durationMs: 100,
        model: 'test-model',
        provider: 'openclaw',
        agentId: 'bartis'
      });

      const useCase = new RunAssignedSpecialistUseCase();
      
      await expect(useCase.execute({
        assignmentId: 'assign-1',
        projectId: 'proj-1',
        userId: 'test-user-id',
        baseRevisionId: 'rev-1',
        changeRequestId: 'req-1',
        input: 'Do something'
      })).rejects.toThrow(/Failed to validate specialist output/);
      
      // Should insert into agentRuns (failed run) but NOT into specialistPerspectives
      expect(db.insert).toHaveBeenCalledTimes(1);
    });
  });

  describe('DirectAgentChatUseCase (Direct Conversation)', () => {
    it('should use direct sessionKey and not persist to canon', async () => {
      const mockAssignment = { projectId: 'proj-1', externalAgentConnectionId: 'conn-1' };
      const mockConn = { externalAgentId: 'bartis', status: 'available' };
      
      (db.where as Mock)
        .mockResolvedValueOnce([mockAssignment])
        .mockResolvedValueOnce([mockConn]);
      
      (OpenClawAgentExecutor.prototype.execute as Mock).mockResolvedValueOnce({
        rawOutput: 'Hello, how can I help?',
        durationMs: 100,
        model: 'test-model',
        provider: 'openclaw',
        agentId: 'bartis'
      });

      const useCase = new DirectAgentChatUseCase();
      const result = await useCase.execute({
        assignmentId: 'assign-1',
        projectId: 'proj-1',
        input: 'Hi',
        userId: 'user-1'
      });

      expect(result.response).toBe('Hello, how can I help?');
      
      // Ensure direct sessionKey
      const execCall = (OpenClawAgentExecutor.prototype.execute as Mock).mock.calls[0][0];
      expect(execCall.sessionKey).toMatch(/^agent:bartis:direct:proj-1:/);
    });
  });

  describe('OpenClawAgentExecutor validation strictness', () => {
    it('should throw if sessionKey prefix does not match agentId', async () => {
      const executor = new OpenClawAgentExecutor();
      
      await expect(executor.execute({
        agentId: 'bartis',
        sessionKey: 'agent:wrong_agent:direct:123',
        input: 'test'
      })).rejects.toThrow(/must start with "agent:bartis:"/);
    });
  });
});
