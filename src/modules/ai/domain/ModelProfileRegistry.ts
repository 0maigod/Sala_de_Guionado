export interface ModelProfile {
  id: string;
  primaryModel: string;
  fallbacks: string[];
  timeoutMs: number;
  params?: Record<string, any>;
}

export class ModelProfileRegistry {
  private profiles: Map<string, ModelProfile> = new Map();

  constructor() {
    // Definimos los perfiles iniciales según configuración
    this.profiles.set('primary_analysis', {
      id: 'primary_analysis',
      primaryModel: process.env.OLLAMA_MODEL || 'gemma3:4b',
      fallbacks: ['gemma3:4b'],
      timeoutMs: 60000
    });

    this.profiles.set('complex_generation', {
      id: 'complex_generation',
      primaryModel: process.env.OLLAMA_MODEL || 'gemma3:12b',
      fallbacks: ['gemma3:4b'],
      timeoutMs: 120000
    });

    this.profiles.set('showrunner', {
      id: 'showrunner',
      primaryModel: process.env.OLLAMA_MODEL || 'gemma3:27b', // Showrunner requires larger context/intelligence
      fallbacks: ['gemma3:12b'],
      timeoutMs: 300000 // 5 minutes for heavy context processing
    });
  }

  getProfile(id: string): ModelProfile {
    const profile = this.profiles.get(id);
    if (!profile) {
      throw new Error(`Model profile ${id} not found in registry.`);
    }
    return profile;
  }
}

export const modelProfileRegistry = new ModelProfileRegistry();
