import { z } from 'zod';

export const InspirationSourceTypeSchema = z.enum([
  'idea',
  'news',
  'image',
  'character',
  'prior_project',
]);

export type InspirationSourceType = z.infer<typeof InspirationSourceTypeSchema>;

export const StartExplorationRequestSchema = z.object({
  projectId: z.string(),
  userId: z.string(),
  sourceType: InspirationSourceTypeSchema,
  originalText: z.string().optional(),
  sourceUrl: z.string().optional(),
  description: z.string().optional(),
  // For MVP we just take strings for attachments. Real attachments would be handled differently.
  attachmentReference: z.string().optional(),
});

export type StartExplorationRequest = z.infer<typeof StartExplorationRequestSchema>;

export const StoryExplorationStatusSchema = z.enum([
  'active',
  'paused',
  'completed',
  'archived',
]);

export type StoryExplorationStatus = z.infer<typeof StoryExplorationStatusSchema>;

export interface StoryExplorationSession {
  id: string;
  projectId: string;
  chatThreadId: string | null;
  questionnaireVersion: string;
  status: StoryExplorationStatus;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InspirationSource {
  id: string;
  sessionId: string;
  sourceType: InspirationSourceType;
  originalText: string | null;
  sourceUrl: string | null;
  attachmentReference: string | null;
  createdAt: Date;
}

export interface StoryExplorationState {
  session: StoryExplorationSession | null;
  inspiration: InspirationSource | null;
  answers?: Record<string, any>;
}
