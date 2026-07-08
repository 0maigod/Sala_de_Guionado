import { pgTable, uuid, varchar, text, timestamp, jsonb, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { projects } from './core';
import { users } from './auth';

export const answerStatusEnum = pgEnum('answer_status', ['answered_by_user', 'proposed_by_room', 'agreed_for_exploration', 'discarded', 'needs_review', 'open']);

export const storyExplorationSessions = pgTable('story_exploration_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  chatThreadId: uuid('chat_thread_id'),
  questionnaireKey: varchar('questionnaire_key', { length: 100 }).notNull(),
  questionnaireVersion: varchar('questionnaire_version', { length: 50 }).notNull(),
  activeQuestionKey: varchar('active_question_key', { length: 100 }),
  status: varchar('status', { length: 50 }).notNull().default('active'), // active, paused, completed, archived
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const explorationAnswers = pgTable('exploration_answers', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => storyExplorationSessions.id, { onDelete: 'cascade' }),
  questionKey: varchar('question_key', { length: 100 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const explorationAnswerVersions = pgTable('exploration_answer_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  answerId: uuid('answer_id').notNull().references(() => explorationAnswers.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  status: answerStatusEnum('status').notNull().default('proposed_by_room'),
  interactionMode: varchar('interaction_mode', { length: 50 }).notNull(), // manual, propose, collaborate, skip
  clientActionId: varchar('client_action_id', { length: 100 }),
  baseAnswerVersionId: uuid('base_answer_version_id'),
  sourceMessageIds: jsonb('source_message_ids'),
  structuredData: jsonb('structured_data'), // For realityRegister, isPremature, provenance, missingPrerequisites, etc.
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inspirationSources = pgTable('inspiration_sources', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => storyExplorationSessions.id),
  sourceType: varchar('source_type', { length: 50 }).notNull(), // idea, news, image, character, prior_project, url, document
  originalText: text('original_text'),
  sourceUrl: text('source_url'),
  attachmentReference: text('attachment_reference'),
  
  // Interpretation fields
  aiInterpretation: text('ai_interpretation'),
  uncertainties: jsonb('uncertainties'), // array of strings
  status: varchar('status', { length: 50 }).notNull().default('draft'), // draft, approved_for_context, rejected
  
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
