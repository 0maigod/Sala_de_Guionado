import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core';
import { projects } from './core';

export const storyExplorationSessions = pgTable('story_exploration_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  chatThreadId: uuid('chat_thread_id'),
  status: varchar('status', { length: 50 }).notNull().default('active'), // active, paused, completed, archived
  createdBy: uuid('created_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inspirationSources = pgTable('inspiration_sources', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => storyExplorationSessions.id),
  sourceType: varchar('source_type', { length: 50 }).notNull(), // idea, news, image, character, prior_project
  originalText: text('original_text'),
  sourceUrl: text('source_url'),
  attachmentReference: text('attachment_reference'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
