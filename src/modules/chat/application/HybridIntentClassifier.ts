import { ChatTurnIntent, ChatIntentSource } from '../domain/types';

export interface ClassificationResult {
  intent: ChatTurnIntent;
  intentSource: ChatIntentSource;
  confidence: number;
}

export class HybridIntentClassifier {
  async classify(
    content: string, 
    explicitIntent?: ChatTurnIntent, 
    signal?: AbortSignal
  ): Promise<ClassificationResult> {
    if (explicitIntent) {
      return { intent: explicitIntent, intentSource: 'ui', confidence: 100 };
    }

    const lowerContent = content.toLowerCase();
    
    if (lowerContent.length < 15 && ['hola', 'hey', 'buenos días'].some(g => lowerContent.includes(g))) {
      return { intent: 'conversation', intentSource: 'deterministic', confidence: 95 };
    }

    if (lowerContent.startsWith('/analizar') || lowerContent.includes('analiza el impacto')) {
      return { intent: 'analyze-impact', intentSource: 'deterministic', confidence: 90 };
    }

    if (lowerContent.startsWith('/cambiar') || lowerContent.includes('propongo que') || lowerContent.includes('cambia') || lowerContent.includes('reescribir') || lowerContent.includes('quiero que')) {
      return { intent: 'request-change', intentSource: 'deterministic', confidence: 90 };
    }

    if (lowerContent.includes('explica') || lowerContent.includes('quién es') || lowerContent.includes('qué pasó')) {
      return { intent: 'explain-canon', intentSource: 'deterministic', confidence: 85 };
    }

    if (lowerContent.includes('podríamos cambiar') || lowerContent.includes('qué pasaría si')) {
      return { intent: 'analyze-impact', intentSource: 'llm', confidence: 60 };
    }

    if (lowerContent.length > 15) {
      // Fallback for demo purposes: assume long texts are change requests if they didn't match anything else
      return { intent: 'request-change', intentSource: 'llm', confidence: 50 };
    }

    return { intent: 'unknown', intentSource: 'llm', confidence: 40 };
  }
}
