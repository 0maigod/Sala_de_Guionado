import { z } from 'zod';

export const ChangeProposalOperationSchema = z.object({
  operationType: z.enum(['create_scene', 'update_scene', 'delete_scene', 'create_character', 'update_character', 'delete_character', 'add_fact', 'remove_fact']),
  targetEntityId: z.string().uuid().optional(),
  targetEntityType: z.enum(['scene', 'character', 'rule']),
  payload: z.record(z.string(), z.any()),
  reasoning: z.string(),
});

export const AiProposalResponseSchema = z.object({
  narrativeImpactSummary: z.string(),
  operations: z.array(ChangeProposalOperationSchema),
});

export type AiProposalResponse = z.infer<typeof AiProposalResponseSchema>;
export type ChangeProposalOperation = z.infer<typeof ChangeProposalOperationSchema>;
