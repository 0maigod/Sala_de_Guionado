import { z } from 'zod';

export const NarrativeDirectionSectionKeySchema = z.enum([
  'tone_and_atmosphere',
  'conflict_engine',
  'stakes_and_dilemmas',
  'thematic_axes',
  'character_trajectories',
  'escalation_logic',
  'resolution_horizon',
  'main_arc_pitch'
]);

// direction_field_candidate_v1
export const DirectionFieldCandidateSchema = z.object({
  contractVersion: z.literal('direction_field_candidate_v1'),
  explorationId: z.string(),
  draftId: z.string(),
  sectionKey: NarrativeDirectionSectionKeySchema,
  status: z.enum(['resolved', 'unresolved']),
  content: z.string().optional(),
  rationale: z.string(),
  unresolvedReason: z.string().optional()
});

// direction_completion_candidate_v1
export const DirectionCompletionCandidateSchema = z.object({
  contractVersion: z.literal('direction_completion_candidate_v1'),
  explorationId: z.string(),
  draftId: z.string(),
  fields: z.array(z.object({
    sectionKey: NarrativeDirectionSectionKeySchema,
    status: z.enum(['resolved', 'unresolved']),
    content: z.string().optional(),
    rationale: z.string()
  }))
});

// direction_alternative_candidate_v1
export const DirectionAlternativeCandidateSchema = z.object({
  contractVersion: z.literal('direction_alternative_candidate_v1'),
  explorationId: z.string(),
  proposedTitle: z.string(),
  shortPremise: z.string().optional(),
  rationale: z.string(),
  fields: z.array(z.object({
    sectionKey: NarrativeDirectionSectionKeySchema,
    status: z.enum(['resolved', 'unresolved']),
    content: z.string().optional()
  }))
});

// direction_comparison_review_v1
export const DirectionComparisonReviewSchema = z.object({
  contractVersion: z.literal('direction_comparison_review_v1'),
  explorationId: z.string(),
  draftIds: z.array(z.string()),
  comparisonMatrix: z.array(z.object({
    sectionKey: NarrativeDirectionSectionKeySchema,
    differences: z.string(),
    strengths: z.record(z.string(), z.string()), // draftId -> strength
    weaknesses: z.record(z.string(), z.string())
  })),
  recommendation: z.string()
});

// direction_combination_candidate_v1
export const DirectionCombinationCandidateSchema = z.object({
  contractVersion: z.literal('direction_combination_candidate_v1'),
  explorationId: z.string(),
  sourceDraftIds: z.array(z.string()).min(2),
  proposedTitle: z.string(),
  rationale: z.string(),
  fields: z.array(z.object({
    sectionKey: NarrativeDirectionSectionKeySchema,
    status: z.enum(['resolved', 'unresolved']),
    content: z.string().optional(),
    derivedFrom: z.enum(['draft_a', 'draft_b', 'synthesis', 'new'])
  }))
});
