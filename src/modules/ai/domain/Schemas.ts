import { z } from 'zod';

export const ChangeProposalOperationSchema = z.object({
  operationType: z.enum(['create_scene', 'update_scene', 'delete_scene', 'create_character', 'update_character', 'delete_character', 'add_fact', 'remove_fact']),
  targetEntityId: z.string().optional(),
  targetEntityType: z.enum(['scene', 'character', 'rule']),
  payload: z.record(z.string(), z.any()),
  reasoning: z.string(),
}).strict();

export const AiProposalResponseSchema = z.object({
  narrativeImpactSummary: z.string(),
  operations: z.array(ChangeProposalOperationSchema),
}).strict();

export type AiProposalResponse = z.infer<typeof AiProposalResponseSchema>;
export type ChangeProposalOperation = z.infer<typeof ChangeProposalOperationSchema>;

export const SpecialistPerspectivePayloadSchema = z.object({
  summary: z.string(),
  findings: z.array(z.string()),
  risks: z.array(z.string()),
  alternatives: z.array(z.string()),
  evidence: z.array(z.object({
    reference: z.string(),
    claim: z.string(),
    excerpt: z.string().optional()
  })),
  unresolvedQuestions: z.array(z.string()),
}).strict();

export type SpecialistPerspectivePayload = z.infer<typeof SpecialistPerspectivePayloadSchema>;
