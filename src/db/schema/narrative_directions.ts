import { pgTable, uuid, varchar, text, timestamp, integer, unique, jsonb, pgEnum, foreignKey } from 'drizzle-orm/pg-core';
import { projects } from './core';
import { users } from './auth';

// Enums
export const narrativeExplorationStatusEnum = pgEnum('narrative_exploration_status', ['draft', 'in_progress', 'ready_for_selection', 'direction_selected']);
export const narrativeDirectionStatusEnum = pgEnum('narrative_direction_status', ['draft', 'in_progress', 'ready_for_comparison']);
export const narrativeDirectionSectionKeyEnum = pgEnum('narrative_direction_section_key', [
  'tone_and_atmosphere',
  'conflict_engine',
  'stakes_and_dilemmas',
  'thematic_axes',
  'character_trajectories',
  'escalation_logic',
  'resolution_horizon',
  'main_arc_pitch'
]);
export const narrativeDirectionAnswerStatusEnum = pgEnum('narrative_direction_answer_status', [
  'open', 'proposed_by_room', 'answered_by_user', 'agreed_for_exploration', 'needs_review', 'discarded'
]);
export const narrativeDirectionProvenanceEnum = pgEnum('narrative_direction_provenance', [
  'user', 'vonclo', 'specialist', 'combined', 'migration', 'unknown'
]);
export const narrativeDirectionDerivationTypeEnum = pgEnum('narrative_direction_derivation_type', [
  'duplicate', 'alternative', 'combination'
]);
export const narrativeDirectionInteractionModeEnum = pgEnum('narrative_direction_interaction_mode', [
  'manual', 'propose', 'collaborate', 'skip', 'leave_open', 'apply_candidate'
]);

// Tables
export const narrativeDirectionExplorations = pgTable('narrative_direction_explorations', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  questionnaireKey: varchar('questionnaire_key').notNull(),
  questionnaireVersion: varchar('questionnaire_version').notNull(),
  status: narrativeExplorationStatusEnum('status').notNull().default('draft'),
  selectedDirectionDraftId: uuid('selected_direction_draft_id'), 
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  archivedAt: timestamp('archived_at'),
}, (t) => [
  unique().on(t.id, t.projectId),
  // Drizzle doesn't support circular FKs directly in the table definition if the other table is defined below.
  // I will add an empty constraint here and we'll handle the circular FK in the migration script explicitly.
]);

export const narrativeDirectionDrafts = pgTable('narrative_direction_drafts', {
  id: uuid('id').primaryKey().defaultRandom(),
  explorationId: uuid('exploration_id').notNull(),
  projectId: uuid('project_id').notNull(),
  title: varchar('title').notNull(),
  position: integer('position').notNull().default(0),
  status: narrativeDirectionStatusEnum('status').notNull().default('draft'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  archivedAt: timestamp('archived_at'),
}, (t) => [
  unique().on(t.id, t.explorationId),
]);

export const narrativeDirectionSelectionEvents = pgTable('narrative_direction_selection_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  explorationId: uuid('exploration_id').notNull().references(() => narrativeDirectionExplorations.id, { onDelete: 'restrict' }),
  previousDirectionDraftId: uuid('previous_direction_draft_id'),
  selectedDirectionDraftId: uuid('selected_direction_draft_id'),
  clientActionId: uuid('client_action_id').notNull(),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.explorationId, t.clientActionId),
]);

export const narrativeDirectionDraftSources = pgTable('narrative_direction_draft_sources', {
  derivedDirectionDraftId: uuid('derived_direction_draft_id').notNull(),
  sourceDirectionDraftId: uuid('source_direction_draft_id').notNull(),
  explorationId: uuid('exploration_id').notNull(),
  derivationType: narrativeDirectionDerivationTypeEnum('derivation_type').notNull(),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.derivedDirectionDraftId, t.sourceDirectionDraftId),
]);

export const narrativeDirectionDraftFields = pgTable('narrative_direction_draft_fields', {
  id: uuid('id').primaryKey().defaultRandom(),
  directionDraftId: uuid('direction_draft_id').notNull().references(() => narrativeDirectionDrafts.id, { onDelete: 'restrict' }),
  sectionKey: narrativeDirectionSectionKeyEnum('section_key').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.directionDraftId, t.sectionKey)
]);

export const narrativeDirectionDraftFieldVersions = pgTable('narrative_direction_draft_field_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  fieldId: uuid('field_id').notNull().references(() => narrativeDirectionDraftFields.id, { onDelete: 'restrict' }),
  baseFieldVersionId: uuid('base_field_version_id'),
  content: text('content').notNull(),
  structuredData: jsonb('structured_data'),
  answerStatus: narrativeDirectionAnswerStatusEnum('answer_status').notNull(),
  interactionMode: narrativeDirectionInteractionModeEnum('interaction_mode').notNull(),
  provenance: narrativeDirectionProvenanceEnum('provenance').notNull(),
  sourceArtifactId: uuid('source_artifact_id'),
  sourceMessageIds: jsonb('source_message_ids'),
  sourceAgentId: varchar('source_agent_id'),
  clientActionId: uuid('client_action_id').notNull(),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.id, t.fieldId),
  unique().on(t.fieldId, t.clientActionId)
]);

import { relations } from 'drizzle-orm';

export const narrativeDirectionExplorationsRelations = relations(narrativeDirectionExplorations, ({ many }) => ({
  drafts: many(narrativeDirectionDrafts)
}));

export const narrativeDirectionDraftsRelations = relations(narrativeDirectionDrafts, ({ one, many }) => ({
  exploration: one(narrativeDirectionExplorations, {
    fields: [narrativeDirectionDrafts.explorationId],
    references: [narrativeDirectionExplorations.id]
  }),
  fields: many(narrativeDirectionDraftFields)
}));

export const narrativeDirectionDraftFieldsRelations = relations(narrativeDirectionDraftFields, ({ one, many }) => ({
  draft: one(narrativeDirectionDrafts, {
    fields: [narrativeDirectionDraftFields.directionDraftId],
    references: [narrativeDirectionDrafts.id]
  }),
  versions: many(narrativeDirectionDraftFieldVersions)
}));

export const narrativeDirectionDraftFieldVersionsRelations = relations(narrativeDirectionDraftFieldVersions, ({ one }) => ({
  field: one(narrativeDirectionDraftFields, {
    fields: [narrativeDirectionDraftFieldVersions.fieldId],
    references: [narrativeDirectionDraftFields.id]
  })
}));

