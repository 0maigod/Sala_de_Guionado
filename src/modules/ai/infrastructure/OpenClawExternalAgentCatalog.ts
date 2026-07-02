import { ExternalAgent, ExternalAgentCatalog, AgentAvailability } from '../contracts/ExternalAgentCatalog';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class OpenClawExternalAgentCatalog implements ExternalAgentCatalog {
  
  /**
   * Provisional solution: Wrap the CLI command since the currently installed OpenClaw
   * version does not expose the catalog via Gateway.
   * This logic is kept entirely inside this infrastructure adapter.
   */
  async listAvailableAgents(): Promise<ExternalAgent[]> {
    try {
      // Usar ruta absoluta para garantizar que funcione en Node si no está en el PATH
      const { stdout } = await execAsync('/opt/homebrew/bin/openclaw agents list --json');
      const agents = JSON.parse(stdout);
      
      return agents.map((a: any) => ({
        externalAgentId: a.id,
        displayName: a.identityName || a.name || a.id,
        workspaceId: a.workspace,
        model: a.model,
        metadata: {
          bindings: a.bindings,
          isDefault: a.isDefault,
          agentDir: a.agentDir
        },
        available: true,
      }));
    } catch (error) {
      console.error('[OpenClawExternalAgentCatalog] Error listing OpenClaw agents:', error);
      return [];
    }
  }

  async getAgent(agentId: string): Promise<ExternalAgent | null> {
    const agents = await this.listAvailableAgents();
    return agents.find(a => a.externalAgentId === agentId) || null;
  }

  async checkAvailability(agentId: string): Promise<AgentAvailability> {
    const agent = await this.getAgent(agentId);
    if (!agent) return 'unavailable';
    return 'available';
  }
}
