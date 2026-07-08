import { create } from 'zustand';

type InteractionMode = 'manual' | 'propose' | 'collaborate' | 'skip' | null;

interface ExplorationState {
  // Contexto activo particionado por proyecto
  contexts: Record<string, {
    activeQuestionKey: string | null;
    interactionMode: InteractionMode;
    sessionId: string | null;
    chatThreadId?: string | null;
    questionnaireVersion: string;
  }>;
  
  // Acciones
  setExplorationContext: (projectId: string, context: Partial<ExplorationState['contexts'][string]>) => void;
  clearExplorationContext: (projectId: string) => void;
}

export const useExplorationStore = create<ExplorationState>((set) => ({
  contexts: {},
  
  setExplorationContext: (projectId, context) => set((state) => ({
    contexts: {
      ...state.contexts,
      [projectId]: {
        ...state.contexts[projectId],
        ...context,
        questionnaireVersion: context.questionnaireVersion || state.contexts[projectId]?.questionnaireVersion || 'v1'
      }
    }
  })),

  clearExplorationContext: (projectId) => set((state) => {
    const newContexts = { ...state.contexts };
    delete newContexts[projectId];
    return { contexts: newContexts };
  }),
}));
