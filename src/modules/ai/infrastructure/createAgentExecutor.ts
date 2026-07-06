import { AgentExecutor } from '../domain/AgentExecutor';
import { MockAgentExecutor } from './MockAgentExecutor';
import { OllamaAgentExecutor } from './OllamaAgentExecutor';

export function createAgentExecutor(): AgentExecutor {
  const provider = process.env.AI_PROVIDER || 'ollama';

  if (provider === 'mock') {
    return new MockAgentExecutor();
  } else if (provider === 'ollama') {
    return new OllamaAgentExecutor();
  }

  throw new Error(`AI Provider ${provider} is not supported yet.`);
}
