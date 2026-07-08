import { pgTable, uuid, varchar, text, timestamp, jsonb, boolean, integer, unique } from 'drizzle-orm/pg-core';
import { projects } from './core';
import { users } from './auth';
import { answerStatusEnum } from './story_plan';
import { chatThreads } from './chat';

export const characterDraftStatusEnum = varchar('status', { length: 50 }).notNull().default('draft'); // draft, in_progress, ready_for_next_stage, archived

export const characterDrafts = pgTable('character_drafts', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  chatThreadId: uuid('chat_thread_id').references(() => chatThreads.id, { onDelete: 'set null' }),
  
  questionnaireKey: varchar('questionnaire_key', { length: 100 }).notNull(),
  questionnaireVersion: varchar('questionnaire_version', { length: 50 }).notNull(),
  activeQuestionKey: varchar('active_question_key', { length: 100 }),
  
  provisionalName: varchar('provisional_name', { length: 255 }).notNull(),
  status: characterDraftStatusEnum,
  position: integer('position').notNull().default(0),
  
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
}, (t) => ({
  unqProjectDraft: unique().on(t.projectId, t.id)
}));

export const characterDraftAnswers = pgTable('character_draft_answers', {
  id: uuid('id').primaryKey().defaultRandom(),
  characterDraftId: uuid('character_draft_id').notNull().references(() => characterDrafts.id, { onDelete: 'cascade' }),
  questionKey: varchar('question_key', { length: 100 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unq: unique().on(t.characterDraftId, t.questionKey)
}));

export const characterDraftAnswerVersions = pgTable('character_draft_answer_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  answerId: uuid('answer_id').notNull().references(() => characterDraftAnswers.id, { onDelete: 'cascade' }),
  
  questionnaireVersion: varchar('questionnaire_version', { length: 50 }).notNull(),
  interactionMode: varchar('interaction_mode', { length: 50 }).notNull(),
  
  content: text('content').notNull(),
  status: answerStatusEnum('status').notNull().default('proposed_by_room'),
  structuredData: jsonb('structured_data'),
  provenance: varchar('provenance', { length: 50 }), // user, vonclo, combined, etc.
  
  sourceMessageIds: jsonb('source_message_ids'),
  sourceArtifactId: varchar('source_artifact_id', { length: 100 }),
  
  baseAnswerVersionId: uuid('base_answer_version_id'),
  clientActionId: varchar('client_action_id', { length: 100 }),
  
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
