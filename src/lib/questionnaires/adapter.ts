import { ExplorationQuestion } from '@/lib/questionnaires/story-plan-v1';

export interface ExplorationAdapter {
  saveDraft: (questionKey: string, content: string, status: string, interactionMode: string, structuredData?: any) => Promise<boolean>;
  sendModeCommand: (questionKey: string, mode: string, questionnaireVersion: string) => Promise<void>;
}
