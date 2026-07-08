import { pgTable, uuid, varchar, text, timestamp, jsonb, unique, foreignKey, check, AnyPgColumn } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { projects } from './core';
import { users } from './auth';
import { characterDrafts } from './character_drafts';
import { answerStatusEnum } from './story_plan';

export const characterRelationshipStatusEnum = varchar('status', { length: 50 }).notNull().default('draft');

export const characterRelationshipPerspectiveEnum = varchar('perspective', { length: 50 }).notNull();

export const characterRelationshipDrafts = pgTable('character_relationship_drafts', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  firstCharacterDraftId: uuid('first_character_draft_id').notNull(),
  secondCharacterDraftId: uuid('second_character_draft_id').notNull(),
  questionnaireKey: varchar('questionnaire_key', { length: 100 }).notNull(),
  questionnaireVersion: varchar('questionnaire_version', { length: 50 }).notNull(),
  status: characterRelationshipStatusEnum,
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
}, (t) => ({
  fkFirstProject: foreignKey({
    columns: [t.projectId, t.firstCharacterDraftId],
    foreignColumns: [characterDrafts.projectId, characterDrafts.id],
    name: 'character_relationship_drafts_project_first_char_fk'
  }).onDelete('restrict'),
  fkSecondProject: foreignKey({
    columns: [t.projectId, t.secondCharacterDraftId],
    foreignColumns: [characterDrafts.projectId, characterDrafts.id],
    name: 'character_relationship_drafts_project_second_char_fk'
  }).onDelete('restrict'),
  chkOrder: check('chk_first_less_than_second', sql`${t.firstCharacterDraftId} < ${t.secondCharacterDraftId}`),
  unqPair: unique('character_relationship_drafts_project_pair_unq').on(t.projectId, t.firstCharacterDraftId, t.secondCharacterDraftId)
}));

export const characterRelationshipDraftFields = pgTable('character_relationship_draft_fields', {
  id: uuid('id').primaryKey().defaultRandom(),
  relationshipDraftId: uuid('relationship_draft_id').notNull().references(() => characterRelationshipDrafts.id, { onDelete: 'restrict' }),
  sectionKey: varchar('section_key', { length: 100 }).notNull(),
  perspective: characterRelationshipPerspectiveEnum,
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqField: unique('character_relationship_draft_fields_unq').on(t.relationshipDraftId, t.sectionKey, t.perspective)
}));

export const characterRelationshipDraftFieldVersions = pgTable('character_relationship_draft_field_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  fieldId: uuid('field_id').notNull().references(() => characterRelationshipDraftFields.id, { onDelete: 'restrict' }),
  questionnaireVersion: varchar('questionnaire_version', { length: 50 }).notNull(),
  interactionMode: varchar('interaction_mode', { length: 50 }).notNull(),
  content: text('content').notNull(),
  answerStatus: answerStatusEnum('answer_status').notNull(),
  structuredData: jsonb('structured_data'),
  provenance: varchar('provenance', { length: 50 }).notNull(),
  sourceMessageIds: jsonb('source_message_ids'),
  sourceArtifactId: varchar('source_artifact_id', { length: 100 }),
  baseFieldVersionId: uuid('base_field_version_id'),
  clientActionId: varchar('client_action_id', { length: 100 }).notNull(),
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  // Self reference setup needs to be done via foreignKey in drizzle
  fkBaseVersion: foreignKey({
    columns: [t.baseFieldVersionId],
    foreignColumns: [t.id],
    name: 'character_relationship_draft_field_versions_base_fk'
  }).onDelete('restrict'),
  unqIdempotency: unique('character_relationship_draft_field_versions_idemp_unq').on(t.fieldId, t.clientActionId)
}));
