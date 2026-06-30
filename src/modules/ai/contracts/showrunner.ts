import { z } from 'zod';

export interface SpecialistPerspective {
  agentProfile: string;
  focusArea: string;
  findings: string[];
  risks: string[];
  suggestions: string[];
  rawResponse?: unknown;
}

export interface PerspectiveDisposition {
  agentProfile: string;
  focusArea: string;
  status: 'adopted' | 'rejected' | 'conserved_as_tension';
  reasoning: string;
}

export interface ProposedNarrativeChange {
  targetReference?: string;
  targetType: 'scene' | 'character' | 'fact' | 'relationship' | 'structure';
  action: 'create' | 'rewrite' | 'remove' | 'reorder';
  intention: string;
  proposedContent?: unknown;
  rationale: string;
}

export interface ShowrunnerResult {
  editorialDecision: string;
  dispositions: PerspectiveDisposition[];
  narrativeArtifact?: Record<string, any>;
  proposedChanges: ProposedNarrativeChange[];
}

export const PerspectiveDispositionSchema = z.object({
  agentProfile: z.string(),
  focusArea: z.string(),
  status: z.enum(['adopted', 'rejected', 'conserved_as_tension']),
  reasoning: z.string(),
});

export const ProposedNarrativeChangeSchema = z.object({
  targetReference: z.string().optional(),
  targetType: z.enum(['scene', 'character', 'fact', 'relationship', 'structure']),
  action: z.enum(['create', 'rewrite', 'remove', 'reorder']),
  intention: z.string(),
  proposedContent: z.any().optional(),
  rationale: z.string(),
});

export const ShowrunnerResultSchema = z.object({
  editorialDecision: z.string(),
  dispositions: z.array(PerspectiveDispositionSchema),
  narrativeArtifact: z.record(z.string(), z.any()).optional().refine(
    (val) => val === undefined || (typeof val === 'object' && val !== null && !Array.isArray(val)),
    { message: "narrativeArtifact must be an object if present, not a string or array" }
  ),
  proposedChanges: z.array(ProposedNarrativeChangeSchema),
});

