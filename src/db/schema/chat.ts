import { pgTable, text, timestamp, uuid, jsonb, pgEnum, unique, check, integer, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { projects } from './core';
import { users } from './auth';
import { changeRequests, impactReports, changeProposals, proposalEvaluations } from './impact';

export const chatMessageRoleEnum = pgEnum('chat_message_role', ['user', 'assistant', 'system']);
export const chatThreadTypeEnum = pgEnum('chat_thread_type', ['orchestration', 'direct']);
export const chatTurnIntentEnum = pgEnum('chat_turn_intent', [
  'conversation', 
  'explain-canon', 
  'analyze-impact', 
  'request-change', 
  'generate-proposal', 
  'evaluate-proposal', 
  'unknown'
]);
export const chatTurnIntentSourceEnum = pgEnum('chat_turn_intent_source', ['ui', 'deterministic', 'llm']);
export const chatArtifactTypeEnum = pgEnum('chat_artifact_type', [
  'change_request', 
  'impact_report', 
  'change_proposal', 
  'proposal_evaluation'
]);

export const chatThreads = pgTable('chat_threads', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  threadType: chatThreadTypeEnum('thread_type').notNull().default('orchestration'),
  assignmentId: uuid('assignment_id'), // para threadType = direct
  openclawSessionKey: text('openclaw_session_key'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  threadId: uuid('thread_id').notNull().references(() => chatThreads.id),
  turnId: uuid('turn_id'), // Set after turn creation if needed, or nullable
  clientMessageId: text('client_message_id').notNull(),
  role: chatMessageRoleEnum('role').notNull(),
  content: text('content').notNull(),
  openclawSessionKey: text('openclaw_session_key'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  unique().on(t.threadId, t.clientMessageId)
]);

export const chatTurns = pgTable('chat_turns', {
  id: uuid('id').primaryKey().defaultRandom(),
  messageId: uuid('message_id').notNull().references(() => chatMessages.id),
  baseRevisionId: uuid('base_revision_id').notNull(),
  
  intent: chatTurnIntentEnum('intent').notNull(),
  intentSource: chatTurnIntentSourceEnum('intent_source').notNull(),
  intentConfidence: integer('intent_confidence'),
  
  // Contexto de Exploración Estructurada
  explorationSessionId: uuid('exploration_session_id'), // fk to storyExplorationSessions
  questionnaireVersion: varchar('questionnaire_version', { length: 50 }),
  questionKey: varchar('question_key', { length: 100 }),
  interactionMode: varchar('interaction_mode', { length: 50 }), // manual, propose, collaborate, skip
  targetType: varchar('target_type', { length: 50 }), // e.g., 'story_plan_question', 'character'
  
  workflowType: text('workflow_type'),
  contextHash: text('context_hash'),
  idempotencyKey: text('idempotency_key').notNull(),
  
  status: text('status').notNull().default('in_progress'), // in_progress, completed, failed, cancelled
  errorInfo: jsonb('error_info'),
  cancellationInfo: jsonb('cancellation_info'),

  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const chatArtifacts = pgTable('chat_artifacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  turnId: uuid('turn_id').notNull().references(() => chatTurns.id),
  artifactType: chatArtifactTypeEnum('artifact_type').notNull(),
  
  changeRequestId: uuid('change_request_id').references(() => changeRequests.id),
  impactReportId: uuid('impact_report_id').references(() => impactReports.id),
  changeProposalId: uuid('change_proposal_id').references(() => changeProposals.id),
  proposalEvaluationId: uuid('proposal_evaluation_id').references(() => proposalEvaluations.id),
  
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  check('chat_artifacts_fk_check', sql`
    (
      (CASE WHEN change_request_id IS NOT NULL THEN 1 ELSE 0 END) +
      (CASE WHEN impact_report_id IS NOT NULL THEN 1 ELSE 0 END) +
      (CASE WHEN change_proposal_id IS NOT NULL THEN 1 ELSE 0 END) +
      (CASE WHEN proposal_evaluation_id IS NOT NULL THEN 1 ELSE 0 END)
    ) = 1
  `)
]);
