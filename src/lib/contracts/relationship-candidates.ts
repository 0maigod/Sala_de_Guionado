import { z } from 'zod';

export const RelationshipCompletionLLMOutputSchema = z.object({
  fields: z.array(z.object({
    sectionKey: z.enum([
      "visible_link",
      "real_link",
      "connection",
      "crossing_risk",
      "feelings",
      "needs",
      "beliefs",
      "secrets"
    ]),
    perspective: z.enum(["shared", "a_to_b", "b_to_a"]),
    outcome: z.enum(["proposed", "unresolved"]),
    content: z.string().nullable(),
    isPremature: z.boolean(),
    missingPrerequisites: z.array(z.string()),
    rationale: z.string().optional(),
    evidenceReferences: z.array(z.string()).optional(),
  })),
  warnings: z.array(z.string())
});

export const RelationshipCompletionCandidateSchema = z.object({
  projectId: z.string().uuid(),
  relationshipDraftId: z.string().uuid(),

  firstCharacterDraftId: z.string().uuid(),
  secondCharacterDraftId: z.string().uuid(),

  questionnaireKey: z.literal("relationship-exploration-v1"),
  questionnaireVersion: z.string(),

  generationMode: z.enum(["missing_fields", "complete_relationship"]),
  executionMode: z.enum(["quick", "writers_room"]),

  contextBuilderVersion: z.string(),
  contextSnapshotHash: z.string(),

  contextVersionIds: z.object({
    storyPlanAnswerVersionIds: z.array(z.string().uuid()),
    characterDraftAnswerVersionIds: z.array(z.string().uuid()),
    relationshipFieldVersionIds: z.array(z.string().uuid()),
    relatedRelationshipFieldVersionIds: z.array(z.string().uuid()),
  }),

  fields: z.array(z.object({
    sectionKey: z.enum([
      "visible_link",
      "real_link",
      "connection",
      "crossing_risk",
      "feelings",
      "needs",
      "beliefs",
      "secrets"
    ]),
    perspective: z.enum(["shared", "a_to_b", "b_to_a"]),
    outcome: z.enum(["proposed", "unresolved"]),
    content: z.string().nullable(),
    baseFieldVersionId: z.string().uuid().nullable(),
    isPremature: z.boolean(),
    missingPrerequisites: z.array(z.string()),
    rationale: z.string().optional(),
    evidenceReferences: z.array(z.string()).optional(),
  })),

  warnings: z.array(z.string()),
  agentId: z.string(),
  sourceRunIds: z.array(z.string().uuid()),
  createdAt: z.string(),
});

export type RelationshipCompletionCandidate = z.infer<typeof RelationshipCompletionCandidateSchema>;

export const RelationshipCoherenceReviewLLMOutputSchema = z.object({
  findings: z.array(z.object({
    category: z.enum([
      "canon_contradiction",
      "tone_inconsistency",
      "logical_gap",
      "missing_context",
      "redundancy"
    ]),
    severity: z.enum(["critical", "warning", "info"]),
    summary: z.string(),
    explanation: z.string(),
    affectedSections: z.array(z.string()),
    proposedAction: z.string().optional()
  })),
  unresolvedQuestions: z.array(z.string())
});

export const RelationshipCoherenceReviewLLMOutputSchemaRefined = z.object({
  findings: RelationshipCoherenceReviewLLMOutputSchema.shape.findings,
  unresolvedQuestions: RelationshipCoherenceReviewLLMOutputSchema.shape.unresolvedQuestions,
});

export const RelationshipCoherenceReviewSchema = z.object({
  projectId: z.string().uuid(),
  relationshipDraftId: z.string().uuid(),
  contextSnapshotHash: z.string(),

  findings: z.array(z.object({
    severity: z.enum(["info", "warning", "critical"]),
    category: z.enum([
      "visible_real_conflict",
      "knowledge_leak",
      "false_reciprocity",
      "character_inconsistency",
      "relationship_inconsistency",
      "dramatic_weakness",
      "missing_information",
      "other"
    ]),
    summary: z.string(),
    explanation: z.string(),
    affectedFields: z.array(z.object({
      sectionKey: z.string(),
      perspective: z.string(),
      fieldVersionId: z.string().uuid().nullable(),
    })),
    evidenceReferences: z.array(z.string()),
    suggestedAction: z.string().optional(),
  })),

  unresolvedQuestions: z.array(z.string()),
  createdAt: z.string(),
});

export type RelationshipCoherenceReview = z.infer<typeof RelationshipCoherenceReviewSchema>;
