import { z } from 'zod';

export const ShowrunnerInputSchema = z.object({
  request: z.object({
    text: z.string(),
    requestedArtifactType: z.string(),
  }),
  projectId: z.string(),
  baseRevisionId: z.string(),
  projectPrinciples: z.unknown().optional(),
  showrunnerPrinciples: z.unknown().optional(),
  relevantCanon: z.object({
    scenes: z.array(z.unknown()).optional(),
    characters: z.array(z.unknown()).optional(),
    facts: z.array(z.unknown()).optional(),
    relationships: z.array(z.unknown()).optional(),
  }),
  impactReport: z.unknown().optional(),
  perspectives: z.array(
    z.object({
      perspectiveId: z.string(),
      externalAgentId: z.string(),
      displayNameSnapshot: z.string(),
      disciplineKey: z.string(),
      disciplineLabel: z.string(),
      summary: z.string(),
      findings: z.array(z.unknown()),
      risks: z.array(z.unknown()),
      alternatives: z.array(z.unknown()),
      evidence: z.array(z.unknown()),
      unresolvedQuestions: z.array(z.string()),
    })
  ),
  mechanicalBundle: z.unknown(),
  outputContractVersion: z.literal("showrunner-result-v1")
});

export type ShowrunnerInput = z.infer<typeof ShowrunnerInputSchema>;

export const ShowrunnerResultSchema = z.object({
  editorialDecision: z.string(),
  rationale: z.string(),
  dispositions: z.array(
    z.object({
      perspectiveId: z.string(),
      status: z.enum([
        "adopted",
        "partially_adopted",
        "rejected",
        "preserved_as_tension",
        "requires_human_decision"
      ]),
      reason: z.string(),
    })
  ),
  preservedTensions: z.array(z.string()),
  humanQuestions: z.array(z.string()),
  narrativeArtifact: z.object({
    artifactType: z.string(),
    title: z.string().optional(),
    targetReference: z.string().optional(),
    content: z.string(),
  }),
  proposedChanges: z.array(
    z.object({
      targetType: z.string(),
      targetReference: z.string().optional(),
      action: z.string(),
      intention: z.string(),
      proposedContent: z.any().optional(),
      rationale: z.string(),
    })
  ),
}).strict();

export type ShowrunnerResult = z.infer<typeof ShowrunnerResultSchema>;
