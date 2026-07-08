import { pgTable, text, timestamp, integer, jsonb, uuid, pgEnum, varchar, boolean } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { projects } from './core';
import { users } from './auth';

export const changeRequestStatusEnum = pgEnum('change_request_status', [
  'pending', 'analyzing', 'proposed', 'applying', 'applied', 'rejected', 'failed'
]);

export const changeRequests = pgTable('change_requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  authorId: uuid('author_id').notNull().references(() => users.id),
  baseRevisionId: uuid('base_revision_id').notNull(),
  intentText: text('intent_text').notNull(),
  status: changeRequestStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const agentRuns = pgTable('agent_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull(),
  changeRequestId: uuid('change_request_id'),
  taskType: varchar('task_type', { length: 50 }).notNull(),
  profile: varchar('profile', { length: 50 }).notNull(),
  orchestrator: varchar('orchestrator', { length: 50 }).notNull(),
  provider: varchar('provider', { length: 50 }).notNull(),
  model: varchar('model', { length: 100 }).notNull(), // This is the effective model
  
  // Tracking & Governance
  baseRevisionId: uuid('base_revision_id'),
  contextHash: varchar('context_hash', { length: 64 }),
  modelProfile: varchar('model_profile', { length: 50 }),
  promptVersion: varchar('prompt_version', { length: 50 }).notNull(),
  schemaVersion: varchar('schema_version', { length: 50 }).notNull(),
  
  // Brief Tracking
  executionBriefId: uuid('execution_brief_id'),
  executionBriefVersion: integer('execution_brief_version'),
  executionBriefHash: varchar('execution_brief_hash', { length: 64 }),
  executionBriefSnapshotJson: jsonb('execution_brief_snapshot_json'),
  inputSnapshotHash: varchar('input_snapshot_hash', { length: 64 }),

  // Exploration Tracking (Story Plan PR 3)
  explorationSessionId: uuid('exploration_session_id'),
  questionKey: varchar('question_key', { length: 100 }),
  contextBuilderVersion: varchar('context_builder_version', { length: 50 }),
  answerVersionIds: jsonb('answer_version_ids'),
  referenceIds: jsonb('reference_ids'),

  fallbackUsed: boolean('fallback_used').notNull().default(false),
  fallbackReason: varchar('fallback_reason', { length: 255 }),
  attemptNumber: integer('attempt_number').notNull().default(1),

  requestPayload: jsonb('request_payload').notNull(),
  rawResponse: text('raw_response').notNull(),
  normalizedResponse: jsonb('normalized_response'),
  validationStatus: varchar('validation_status', { length: 50 }).notNull(),
  durationMs: integer('duration_ms').notNull(),
  errorCode: varchar('error_code', { length: 50 }),
  
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const agentRunAttempts = pgTable('agent_run_attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  agentRunId: uuid('agent_run_id').notNull(),
  attemptNumber: integer('attempt_number').notNull(),
  attemptType: varchar('attempt_type', { length: 50 }).notNull(), // 'initial' or 'repair'
  sessionKey: varchar('session_key', { length: 255 }).notNull(),
  model: varchar('model', { length: 100 }).notNull(),
  rawOutput: text('raw_output').notNull(),
  validationErrors: jsonb('validation_errors'),
  validationStatus: varchar('validation_status', { length: 50 }).notNull(), // 'success' or 'failed'
  durationMs: integer('duration_ms').notNull(),
  contractVersion: varchar('contract_version', { length: 50 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const impactReports = pgTable('impact_reports', {
  id: uuid('id').primaryKey().defaultRandom(),
  changeRequestId: uuid('change_request_id').notNull().references(() => changeRequests.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const impactProvenanceEnum = pgEnum('impact_provenance', ['direct', 'programmatic', 'ai']);

export const impactItems = pgTable('impact_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  reportId: uuid('report_id').notNull().references(() => impactReports.id),
  agentRunId: uuid('agent_run_id').references(() => agentRuns.id),
  sourceEntityId: uuid('source_entity_id'),
  sourceEntityType: text('source_entity_type'),
  affectedEntityId: uuid('affected_entity_id'),
  affectedEntityType: text('affected_entity_type'),
  impactType: varchar('impact_type', { length: 50 }).notNull(),
  severity: varchar('severity', { length: 20 }).notNull(),
  evidence: text('evidence').notNull(),
  provenance: impactProvenanceEnum('provenance').notNull(),
  status: varchar('status', { length: 50 }).notNull().default('identified'),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
});

export const showrunnerRuns = pgTable('showrunner_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  changeRequestId: uuid('change_request_id').notNull().references(() => changeRequests.id),
  baseRevisionId: uuid('base_revision_id').notNull(),
  perspectiveSessionId: uuid('perspective_session_id'),
  modelProfileId: varchar('model_profile_id', { length: 50 }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('running'),
  decisionsJson: jsonb('decisions_json'),
  proposedChangesJson: jsonb('proposed_changes_json'),
  narrativeArtifactJson: jsonb('narrative_artifact_json'),
  rawOutput: text('raw_output'),
  error: text('error'),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});

export const changeProposals = pgTable('change_proposals', {
  id: uuid('id').primaryKey().defaultRandom(),
  reportId: uuid('report_id').notNull().references(() => impactReports.id),
  showrunnerRunId: uuid('showrunner_run_id').references(() => showrunnerRuns.id),
  proposalLineageId: uuid('proposal_lineage_id').notNull(),
  proposalNumber: integer('proposal_number').notNull(),
  proposalVersion: integer('proposal_version').notNull(),
  supersedesProposalId: uuid('supersedes_proposal_id'),
  baseRevisionId: uuid('base_revision_id').notNull(),
  status: varchar('status', { length: 50 }).notNull().default('draft'),
  rejectionReason: text('rejection_reason'),
  dryRunResultJson: jsonb('dry_run_result_json'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const proposalBatches = pgTable('proposal_batches', {
  id: uuid('id').primaryKey().defaultRandom(),
  proposalId: uuid('proposal_id').notNull().references(() => changeProposals.id),
  name: text('name').notNull(),
  sequence: integer('sequence').notNull(),
});

export const proposalOperations = pgTable('proposal_operations', {
  id: uuid('id').primaryKey().defaultRandom(),
  batchId: uuid('batch_id').notNull().references(() => proposalBatches.id),
  operationType: text('operation_type').notNull(),
  targetEntityId: uuid('target_entity_id'),
  targetEntityType: text('target_entity_type').notNull(),
  expectedEntityVersionId: uuid('expected_entity_version_id'),
  payload: jsonb('payload').notNull(),
  status: text('status').default('pending').notNull(),
});

export const proposalOperationDependencies = pgTable('proposal_operation_dependencies', {
  id: uuid('id').primaryKey().defaultRandom(),
  operationId: uuid('operation_id').notNull().references(() => proposalOperations.id),
  dependsOnOperationId: uuid('depends_on_operation_id').notNull(),
});

export const proposalOperationDecisions = pgTable('proposal_operation_decisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  operationId: uuid('operation_id').notNull().references(() => proposalOperations.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  decision: text('decision').notNull(), // 'approved', 'rejected', 'modified'
  modifiedPayload: jsonb('modified_payload'),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const proposalEvaluations = pgTable('proposal_evaluations', {
  id: uuid('id').primaryKey().defaultRandom(),
  proposalId: uuid('proposal_id').notNull().references(() => changeProposals.id),
  evaluatorProfile: varchar('evaluator_profile', { length: 50 }).notNull(),
  agentRunId: uuid('agent_run_id').notNull().references(() => agentRuns.id),
  rubricVersion: varchar('rubric_version', { length: 20 }).notNull(),
  baseRevisionId: uuid('base_revision_id').notNull(),
  status: varchar('status', { length: 50 }).notNull().default('completed'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const proposalEvaluationDimensions = pgTable('proposal_evaluation_dimensions', {
  id: uuid('id').primaryKey().defaultRandom(),
  evaluationId: uuid('evaluation_id').notNull().references(() => proposalEvaluations.id),
  dimension: varchar('dimension', { length: 50 }).notNull(), // canon_alignment, continuity, tone_alignment, etc.
  rating: integer('rating').notNull(), // 1 to 5
  confidence: integer('confidence'), // 1 to 100
  reasoning: text('reasoning').notNull(),
  evidence: text('evidence'),
});

export const proposalDryRuns = pgTable('proposal_dry_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  proposalId: uuid('proposal_id').notNull().references(() => changeProposals.id),
  baseRevisionId: uuid('base_revision_id').notNull(),
  status: varchar('status', { length: 50 }).notNull(),
  resultJson: jsonb('result_json').notNull(),
  operationsFingerprint: varchar('operations_fingerprint', { length: 64 }).notNull(),
  userId: uuid('user_id').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
