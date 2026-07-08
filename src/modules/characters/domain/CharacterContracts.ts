import { z } from 'zod';

export const CharacterDraftStatusSchema = z.enum([
  'draft',
  'in_progress',
  'ready_for_next_stage',
  'archived',
]);

export type CharacterDraftStatus = z.infer<typeof CharacterDraftStatusSchema>;

export interface CharacterDraft {
  id: string;
  projectId: string;
  chatThreadId: string | null;
  questionnaireKey: string;
  questionnaireVersion: string;
  activeQuestionKey: string | null;
  provisionalName: string;
  status: CharacterDraftStatus;
  position: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Date | null;
}

// Zod Schema for field candidate as requested by the user
export const CharacterFieldCandidateSchema = z.object({
  artifactType: z.literal('character_field_candidate'),
  projectId: z.string().uuid(),
  characterDraftId: z.string().uuid(),
  questionnaireKey: z.string(),
  questionnaireVersion: z.string(),
  questionKey: z.string(),
  content: z.string(),
  agentId: z.string().optional(),
  sourceMessageIds: z.array(z.string()).optional(),
  isPremature: z.boolean().optional(),
  missingPrerequisites: z.array(z.string()).optional(),
  createdAt: z.string().optional()
});

export type CharacterFieldCandidate = z.infer<typeof CharacterFieldCandidateSchema>;
