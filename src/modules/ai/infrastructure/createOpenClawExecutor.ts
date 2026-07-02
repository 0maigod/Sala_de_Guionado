import { OpenClawAgentExecutor } from './OpenClawAgentExecutor';
import { MockOpenClawAgentExecutor } from './MockOpenClawAgentExecutor';

export function createOpenClawExecutor(): OpenClawAgentExecutor {
  const isTest = process.env.NODE_ENV === 'test';
  const isMock = process.env.AI_EXECUTOR === 'mock';

  if (isMock) {
    if (!isTest) {
      throw new Error("AI_EXECUTOR=mock is strictly prohibited outside of NODE_ENV=test");
    }
    return new MockOpenClawAgentExecutor();
  }

  return new OpenClawAgentExecutor();
}
