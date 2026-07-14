import { pgTable, uuid, varchar, text, timestamp, jsonb, boolean, unique, foreignKey, check, pgEnum } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { projects, revisions } from './core';
import { users } from './auth';
import { characters } from './narrative';

// --- ENUMS ---
export const entityTypeEnum = pgEnum('entity_type', ['project', 'character', 'relationship']);
export const statementKindEnum = pgEnum('statement_kind', ['canonical_fact', 'character_belief', 'emotional_state', 'character_motivation', 'narrative_direction']);
export const truthStatusEnum = pgEnum('truth_status', ['true_in_canon', 'false_in_canon', 'unknown_in_canon', 'not_applicable']);
export const temporalScopeTypeEnum = pgEnum('temporal_scope_type', ['timeless', 'current', 'past', 'future_expected', 'valid_during_range', 'unknown']);
export const statementStatusEnum = pgEnum('statement_status', ['active', 'retired']);
export const knowledgeStateEnum = pgEnum('knowledge_state', ['knows', 'believes', 'suspects', 'does_not_know', 'is_hidden_from']);
export const openQuestionStatusEnum = pgEnum('open_question_status', ['open', 'deferred', 'resolved', 'discarded']);
export const provenanceTypeEnum = pgEnum('provenance_type', ['user', 'vonclo', 'combined', 'migration', 'system']);
export const knowledgePolicyEnum = pgEnum('knowledge_policy', ['public', 'restricted', 'unknown_to_characters', 'author_only', 'unspecified']);

// --- PROVENANCE ---
export const narrativeProvenance = pgTable('narrative_provenance', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  provenanceType: provenanceTypeEnum('provenance_type').notNull(),
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  originatingCommandId: uuid('originating_command_id'), // Optional FK to idempotencyKeys
});

export const narrativeProvenanceLegacySources = pgTable('narrative_provenance_legacy_sources', {
  id: uuid('id').primaryKey().defaultRandom(),
  provenanceId: uuid('provenance_id').notNull().references(() => narrativeProvenance.id, { onDelete: 'cascade' }),
  legacyId: uuid('legacy_id').notNull(),
});

export const narrativeProvenanceArtifacts = pgTable('narrative_provenance_artifacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  provenanceId: uuid('provenance_id').notNull().references(() => narrativeProvenance.id, { onDelete: 'cascade' }),
  artifactId: uuid('artifact_id').notNull(),
});

// --- ENTITIES PROXY ---
export const narrativeEntities = pgTable('narrative_entities', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  entityType: entityTypeEnum('entity_type').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqIdProj: unique('narrative_entities_id_proj_unq').on(t.id, t.projectId),
  unqIdProjTyp: unique('narrative_entities_id_proj_typ_unq').on(t.id, t.projectId, t.entityType)
}));

export const narrativeEntityCharacters = pgTable('narrative_entity_characters', {
  entityId: uuid('entity_id').primaryKey(),
  projectId: uuid('project_id').notNull(),
  entityType: entityTypeEnum('entity_type').notNull().default('character'),
  characterId: uuid('character_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  chkType: check('chk_entity_type_char', sql`${t.entityType} = 'character'`),
  unqChar: unique('narrative_entity_characters_char_unq').on(t.characterId),
  fkEntity: foreignKey({
    columns: [t.entityId, t.projectId, t.entityType],
    foreignColumns: [narrativeEntities.id, narrativeEntities.projectId, narrativeEntities.entityType],
    name: 'narrative_entity_characters_entity_fk'
  }).onDelete('restrict'),
  fkCharacter: foreignKey({
    columns: [t.characterId, t.projectId],
    foreignColumns: [characters.id, characters.projectId],
    name: 'narrative_entity_characters_char_fk'
  }).onDelete('restrict'),
}));

export const narrativeEntityProjects = pgTable('narrative_entity_projects', {
  entityId: uuid('entity_id').primaryKey(),
  projectId: uuid('project_id').notNull(),
  entityType: entityTypeEnum('entity_type').notNull().default('project'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  chkType: check('chk_entity_type_proj', sql`${t.entityType} = 'project'`),
  unqProj: unique('narrative_entity_projects_proj_unq').on(t.projectId),
  fkEntity: foreignKey({
    columns: [t.entityId, t.projectId, t.entityType],
    foreignColumns: [narrativeEntities.id, narrativeEntities.projectId, narrativeEntities.entityType],
    name: 'narrative_entity_projects_entity_fk'
  }).onDelete('restrict'),
}));

// --- RELATIONSHIPS (Identidad compartida) ---
export const characterRelationships = pgTable('character_relationships', {
  id: uuid('id').primaryKey(), // Same as narrative_entities.id
  projectId: uuid('project_id').notNull(),
  entityType: entityTypeEnum('entity_type').notNull().default('relationship'),
  characterAId: uuid('character_a_id').notNull(),
  characterBId: uuid('character_b_id').notNull(),
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  chkType: check('chk_entity_type_rel', sql`${t.entityType} = 'relationship'`),
  chkOrder: check('chk_rel_order', sql`${t.characterAId} < ${t.characterBId}`),
  unqPair: unique('character_relationships_pair_unq').on(t.projectId, t.characterAId, t.characterBId),
  unqIdProj: unique('character_relationships_id_proj_unq').on(t.id, t.projectId),
  fkEntity: foreignKey({
    columns: [t.id, t.projectId, t.entityType],
    foreignColumns: [narrativeEntities.id, narrativeEntities.projectId, narrativeEntities.entityType],
    name: 'character_relationships_entity_fk'
  }).onDelete('restrict'),
  fkCharA: foreignKey({
    columns: [t.characterAId, t.projectId],
    foreignColumns: [characters.id, characters.projectId],
    name: 'character_relationships_char_a_fk'
  }).onDelete('restrict'),
  fkCharB: foreignKey({
    columns: [t.characterBId, t.projectId],
    foreignColumns: [characters.id, characters.projectId],
    name: 'character_relationships_char_b_fk'
  }).onDelete('restrict')
}));

export const characterRelationshipVersions = pgTable('character_relationship_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  relationshipId: uuid('relationship_id').notNull(),
  projectId: uuid('project_id').notNull(),
  revisionId: uuid('revision_id').notNull(),
  baseRelationshipVersionId: uuid('base_relationship_version_id'),
  label: varchar('label').notNull(),
  description: text('description'),
  status: statementStatusEnum('status').notNull().default('active'),
  provenanceId: uuid('provenance_id').notNull().references(() => narrativeProvenance.id),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqIdRel: unique('character_rel_versions_id_rel_unq').on(t.id, t.relationshipId),
  unqRelRev: unique('character_rel_versions_rel_rev_unq').on(t.relationshipId, t.revisionId),
  fkRelProj: foreignKey({
    columns: [t.relationshipId, t.projectId],
    foreignColumns: [characterRelationships.id, characterRelationships.projectId],
    name: 'character_rel_versions_rel_fk'
  }).onDelete('restrict'),
  fkRevProj: foreignKey({
    columns: [t.revisionId, t.projectId],
    foreignColumns: [revisions.id, revisions.projectId],
    name: 'character_rel_versions_rev_fk'
  }).onDelete('restrict'),
  fkBase: foreignKey({
    columns: [t.baseRelationshipVersionId, t.relationshipId],
    foreignColumns: [t.id, t.relationshipId],
    name: 'character_rel_versions_base_fk'
  }).onDelete('restrict'),
}));

// --- STATEMENTS ---
export const narrativeStatements = pgTable('narrative_statements', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull(),
  statementKind: statementKindEnum('statement_kind').notNull(),
  subjectEntityId: uuid('subject_entity_id').notNull(),
  objectEntityId: uuid('object_entity_id'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  archivedAt: timestamp('archived_at', { withTimezone: true }), // Read projection only
}, (t) => ({
  unqIdProj: unique('narrative_statements_id_proj_unq').on(t.id, t.projectId),
  fkProj: foreignKey({
    columns: [t.projectId],
    foreignColumns: [projects.id],
    name: 'narrative_statements_proj_fk'
  }).onDelete('restrict'),
  fkSubject: foreignKey({
    columns: [t.subjectEntityId, t.projectId],
    foreignColumns: [narrativeEntities.id, narrativeEntities.projectId],
    name: 'narrative_statements_subject_fk'
  }).onDelete('restrict'),
  fkObject: foreignKey({
    columns: [t.objectEntityId, t.projectId],
    foreignColumns: [narrativeEntities.id, narrativeEntities.projectId],
    name: 'narrative_statements_object_fk'
  }).onDelete('restrict')
}));

export const narrativeStatementVersions = pgTable('narrative_statement_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  statementId: uuid('statement_id').notNull(),
  projectId: uuid('project_id').notNull(),
  revisionId: uuid('revision_id').notNull(),
  baseStatementVersionId: uuid('base_statement_version_id'),
  
  content: text('content').notNull(),
  structuredData: jsonb('structured_data'), // For schema-based content
  
  truthStatus: truthStatusEnum('truth_status').notNull(),
  temporalScopeType: temporalScopeTypeEnum('temporal_scope_type').notNull(),
  validFromLabel: varchar('valid_from_label'),
  validUntilLabel: varchar('valid_until_label'),
  knowledgePolicy: knowledgePolicyEnum('knowledge_policy').notNull().default('public'),
  
  status: statementStatusEnum('status').notNull().default('active'),
  provenanceId: uuid('provenance_id').notNull().references(() => narrativeProvenance.id),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  chkTemp: check('chk_statement_temp_range', sql`${t.temporalScopeType} != 'valid_during_range' OR ${t.validFromLabel} IS NOT NULL OR ${t.validUntilLabel} IS NOT NULL`),
  unqIdStat: unique('narrative_statement_versions_id_stat_unq').on(t.id, t.statementId),
  unqStatementRev: unique('narrative_statement_versions_stat_rev_unq').on(t.statementId, t.revisionId),
  unqIdProj: unique('narrative_statement_versions_id_proj_unq').on(t.id, t.projectId), // For knowledge FK
  
  fkStatementProj: foreignKey({
    columns: [t.statementId, t.projectId],
    foreignColumns: [narrativeStatements.id, narrativeStatements.projectId],
    name: 'narrative_statement_versions_stat_fk'
  }).onDelete('restrict'),
  fkRevProj: foreignKey({
    columns: [t.revisionId, t.projectId],
    foreignColumns: [revisions.id, revisions.projectId],
    name: 'narrative_statement_versions_rev_fk'
  }).onDelete('restrict'),
  fkBase: foreignKey({
    columns: [t.baseStatementVersionId, t.statementId],
    foreignColumns: [t.id, t.statementId],
    name: 'narrative_statement_versions_base_fk'
  }).onDelete('restrict')
}));

export const narrativeStatementKnowledge = pgTable('narrative_statement_knowledge', {
  id: uuid('id').primaryKey().defaultRandom(),
  statementVersionId: uuid('statement_version_id').notNull(),
  projectId: uuid('project_id').notNull(),
  characterId: uuid('character_id').notNull(),
  knowledgeState: knowledgeStateEnum('knowledge_state').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqStatChar: unique('narrative_statement_knowledge_stat_char_unq').on(t.statementVersionId, t.characterId),
  fkStatProj: foreignKey({
    columns: [t.statementVersionId, t.projectId],
    foreignColumns: [narrativeStatementVersions.id, narrativeStatementVersions.projectId],
    name: 'narrative_statement_knowledge_stat_fk'
  }).onDelete('restrict'),
  fkCharProj: foreignKey({
    columns: [t.characterId, t.projectId],
    foreignColumns: [characters.id, characters.projectId], 
    name: 'narrative_statement_knowledge_char_fk'
  }).onDelete('restrict')
}));

// --- PRINCIPLES & QUESTIONS ---
export const projectPrinciples = pgTable('project_principles', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqIdProj: unique('project_principles_id_proj_unq').on(t.id, t.projectId)
}));

export const projectPrincipleVersions = pgTable('project_principle_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  principleId: uuid('principle_id').notNull(),
  projectId: uuid('project_id').notNull(),
  revisionId: uuid('revision_id').notNull(),
  basePrincipleVersionId: uuid('base_principle_version_id'),
  content: text('content').notNull(),
  isConstraint: boolean('is_constraint').notNull().default(false),
  status: statementStatusEnum('status').notNull().default('active'),
  provenanceId: uuid('provenance_id').notNull().references(() => narrativeProvenance.id),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqIdPrin: unique('project_principle_versions_id_prin_unq').on(t.id, t.principleId),
  unqPrinRev: unique('project_principle_versions_prin_rev_unq').on(t.principleId, t.revisionId),
  fkPrinProj: foreignKey({
    columns: [t.principleId, t.projectId],
    foreignColumns: [projectPrinciples.id, projectPrinciples.projectId],
    name: 'project_principle_versions_prin_fk'
  }).onDelete('restrict'),
  fkRevProj: foreignKey({
    columns: [t.revisionId, t.projectId],
    foreignColumns: [revisions.id, revisions.projectId],
    name: 'project_principle_versions_rev_fk'
  }).onDelete('restrict'),
  fkBase: foreignKey({
    columns: [t.basePrincipleVersionId, t.principleId],
    foreignColumns: [t.id, t.principleId],
    name: 'project_principle_versions_base_fk'
  }).onDelete('restrict')
}));

export const openQuestions = pgTable('open_questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  relatedEntityId: uuid('related_entity_id'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqIdProj: unique('open_questions_id_proj_unq').on(t.id, t.projectId),
  fkEntity: foreignKey({
    columns: [t.relatedEntityId, t.projectId],
    foreignColumns: [narrativeEntities.id, narrativeEntities.projectId],
    name: 'open_questions_entity_fk'
  }).onDelete('restrict')
}));

export const openQuestionVersions = pgTable('open_question_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  questionId: uuid('question_id').notNull(),
  projectId: uuid('project_id').notNull(),
  revisionId: uuid('revision_id').notNull(),
  baseQuestionVersionId: uuid('base_question_version_id'),
  content: text('content').notNull(),
  status: openQuestionStatusEnum('status').notNull().default('open'),
  priority: varchar('priority', { length: 50 }),
  provenanceId: uuid('provenance_id').notNull().references(() => narrativeProvenance.id),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqIdQues: unique('open_question_versions_id_ques_unq').on(t.id, t.questionId),
  unqQuesRev: unique('open_question_versions_ques_rev_unq').on(t.questionId, t.revisionId),
  fkQuesProj: foreignKey({
    columns: [t.questionId, t.projectId],
    foreignColumns: [openQuestions.id, openQuestions.projectId],
    name: 'open_question_versions_ques_fk'
  }).onDelete('restrict'),
  fkRevProj: foreignKey({
    columns: [t.revisionId, t.projectId],
    foreignColumns: [revisions.id, revisions.projectId],
    name: 'open_question_versions_rev_fk'
  }).onDelete('restrict'),
  fkBase: foreignKey({
    columns: [t.baseQuestionVersionId, t.questionId],
    foreignColumns: [t.id, t.questionId],
    name: 'open_question_versions_base_fk'
  }).onDelete('restrict')
}));

// --- LEGACY MAPPINGS FOR BACKFILL ---
export const narrativeStatementLegacyMappings = pgTable('narrative_statement_legacy_mappings', {
  id: uuid('id').primaryKey().defaultRandom(),
  legacyCharacterFactId: uuid('legacy_character_fact_id').notNull(),
  narrativeStatementId: uuid('narrative_statement_id').notNull().references(() => narrativeStatements.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqLegacyFact: unique('narrative_statement_legacy_mappings_fact_unq').on(t.legacyCharacterFactId)
}));

export const narrativeStatementVersionLegacyMappings = pgTable('narrative_statement_version_legacy_mappings', {
  id: uuid('id').primaryKey().defaultRandom(),
  legacyCharacterFactVersionId: uuid('legacy_character_fact_version_id').notNull(),
  narrativeStatementVersionId: uuid('narrative_statement_version_id').notNull().references(() => narrativeStatementVersions.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  unqLegacyFactVer: unique('narrative_statement_version_legacy_mappings_ver_unq').on(t.legacyCharacterFactVersionId)
}));

export const pr4aRollbackFactMappings = pgTable('pr4a_rollback_fact_mappings', {
  narrativeStatementId: uuid('narrative_statement_id').notNull().unique(),
  rollbackCharacterFactId: uuid('rollback_character_fact_id').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const pr4aRollbackFactVersionMappings = pgTable('pr4a_rollback_fact_version_mappings', {
  narrativeStatementVersionId: uuid('narrative_statement_version_id').notNull().unique(),
  rollbackCharacterFactVersionId: uuid('rollback_character_fact_version_id').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
