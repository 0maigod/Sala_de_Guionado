import { z } from 'zod';

export const relationshipFieldCandidateSchema = z.object({
  projectId: z.string().uuid(),
  relationshipDraftId: z.string().uuid(),
  firstCharacterDraftId: z.string().uuid(),
  secondCharacterDraftId: z.string().uuid(),
  questionnaireKey: z.string(),
  questionnaireVersion: z.string(),
  sectionKey: z.string(),
  perspective: z.string(),
  content: z.string(),
  agentId: z.string().uuid().optional().nullable(),
  sourceMessageIds: z.array(z.string()).optional().nullable(),
  isPremature: z.boolean().optional(),
  missingPrerequisites: z.array(z.string()).optional(),
  createdAt: z.string().datetime()
});

export type RelationshipFieldCandidate = z.infer<typeof relationshipFieldCandidateSchema>;
