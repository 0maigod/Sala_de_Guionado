import { pgTable, uuid, varchar, timestamp, integer, unique, jsonb, boolean, text, pgEnum } from 'drizzle-orm/pg-core';
import { projects, revisions } from './core';
import { agentRuns } from './impact';

export const perspectiveSessionStatusEnum = pgEnum('perspective_session_status', ['pending', 'running', 'partially_completed', 'completed', 'failed', 'cancelled']);

export const perspectiveSessions = pgTable('perspective_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  baseRevisionId: uuid('base_revision_id').notNull().references(() => revisions.id, { onDelete: 'restrict' }),
  workflowRunId: uuid('workflow_run_id'),
  requestText: text('request_text').notNull(),
  status: perspectiveSessionStatusEnum('status').notNull().default('pending'),
  expectedSpecialistCount: integer('expected_specialist_count').notNull(),
  completedSpecialistCount: integer('completed_specialist_count').notNull().default(0),
  failedSpecialistCount: integer('failed_specialist_count').notNull().default(0),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
});

export const mechanicalPerspectiveBundles = pgTable('mechanical_perspective_bundles', {
  id: uuid('id').primaryKey().defaultRandom(),
  perspectiveSessionId: uuid('perspective_session_id').notNull().references(() => perspectiveSessions.id, { onDelete: 'restrict' }),
  baseRevisionId: uuid('base_revision_id').notNull().references(() => revisions.id, { onDelete: 'restrict' }),
  algorithmVersion: varchar('algorithm_version', { length: 50 }).notNull(),
  inputHash: varchar('input_hash', { length: 64 }).notNull(),
  resultJson: jsonb('result_json').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.perspectiveSessionId, t.algorithmVersion, t.inputHash)
]);

export const externalAgentConnections = pgTable('external_agent_connections', {
  id: uuid('id').primaryKey().defaultRandom(),
  provider: varchar('provider').notNull(),
  externalAgentId: varchar('external_agent_id').notNull(),
  displayNameSnapshot: varchar('display_name_snapshot').notNull(),
  workspaceIdSnapshot: varchar('workspace_id_snapshot'),
  modelSnapshot: varchar('model_snapshot'),
  status: varchar('status').notNull(), // 'available', 'unavailable', 'invalid'
  firstDiscoveredAt: timestamp('first_discovered_at').notNull().defaultNow(),
  lastSeenAt: timestamp('last_seen_at').notNull().defaultNow(),
  lastSyncedAt: timestamp('last_synced_at').notNull().defaultNow(),
  metadataJson: jsonb('metadata_json'),
}, (t) => [
  unique().on(t.provider, t.externalAgentId)
]);

export const agentExecutionBriefs = pgTable('agent_execution_briefs', {
  id: uuid('id').primaryKey().defaultRandom(),
  stableKey: varchar('stable_key').notNull(),
  version: integer('version').notNull(),
  externalAgentConnectionId: uuid('external_agent_connection_id').notNull().references(() => externalAgentConnections.id, { onDelete: 'restrict' }),
  roleSummary: varchar('role_summary').notNull(),
  responsibilitiesJson: jsonb('responsibilities_json').notNull(),
  prohibitionsJson: jsonb('prohibitions_json').notNull(),
  outputContract: varchar('output_contract').notNull(),
  outputContractVersion: varchar('output_contract_version').notNull(),
  status: varchar('status').notNull().default('active'), // 'draft', 'active', 'retired'
  supersedesBriefId: uuid('supersedes_brief_id'), // self-referential
  createdBy: uuid('created_by').notNull(), // For MVP we can just use a dummy or system user
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.stableKey, t.version)
]);

export const projectAgentAssignments = pgTable('project_agent_assignments', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  externalAgentConnectionId: uuid('external_agent_connection_id').notNull().references(() => externalAgentConnections.id, { onDelete: 'restrict' }),
  executionRole: varchar('execution_role').notNull(), // 'specialist', 'showrunner', 'evaluator'
  executionBriefId: uuid('execution_brief_id').notNull().references(() => agentExecutionBriefs.id, { onDelete: 'restrict' }),
  outputContract: varchar('output_contract').notNull(),
  required: boolean('required').notNull().default(false),
  enabled: boolean('enabled').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const specialistPerspectives = pgTable('specialist_perspectives', {
  id: uuid('id').primaryKey().defaultRandom(), // this acts as perspectiveId
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  baseRevisionId: uuid('base_revision_id').notNull().references(() => revisions.id, { onDelete: 'restrict' }),
  assignmentId: uuid('assignment_id').notNull().references(() => projectAgentAssignments.id, { onDelete: 'restrict' }),
  agentRunId: uuid('agent_run_id').notNull().references(() => agentRuns.id, { onDelete: 'restrict' }),
  perspectiveSessionId: uuid('perspective_session_id').notNull().references(() => perspectiveSessions.id, { onDelete: 'restrict' }),
  discipline: varchar('discipline').notNull(),
  summary: varchar('summary').notNull(),
  findings: jsonb('findings').notNull(),
  risks: jsonb('risks').notNull(),
  alternatives: jsonb('alternatives').notNull(),
  evidence: jsonb('evidence').notNull(),
  unresolvedQuestions: jsonb('unresolved_questions').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
