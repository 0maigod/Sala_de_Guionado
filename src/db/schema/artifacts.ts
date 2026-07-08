import { pgTable, text, timestamp, uuid, varchar, jsonb } from 'drizzle-orm/pg-core';
import { projects } from './core';
import { users } from './auth';

export const narrativeArtifacts = pgTable('narrative_artifacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  targetId: uuid('target_id').notNull(), // relationshipDraftId, etc.
  artifactType: varchar('artifact_type', { length: 50 }).notNull(), // relationship_completion_candidate, relationship_coherence_review
  schemaVersion: varchar('schema_version', { length: 50 }).notNull(),
  
  status: varchar('status', { length: 50 }).notNull().default('pending'), // pending, running, completed, failed, cancelled, superseded
  clientActionId: varchar('client_action_id', { length: 100 }),
  
  payload: jsonb('payload'),
  sourceRunIds: jsonb('source_run_ids'), // Array of agent_run UUIDs
  
  createdBy: uuid('created_by').references(() => users.id),

  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  failedAt: timestamp('failed_at', { withTimezone: true }),
  cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
});
