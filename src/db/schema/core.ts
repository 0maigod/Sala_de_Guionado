import { pgTable, uuid, varchar, timestamp, integer, unique, jsonb } from 'drizzle-orm/pg-core';
import { users } from './auth';

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name').notNull(),
  currentRevisionId: uuid('current_revision_id'), // fk defined in sql
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => ({
  unqIdProj: unique('projects_id_proj_unq').on(t.id) // Well, projectid is id here
}));

export const projectCounters = pgTable('project_counters', {
  projectId: uuid('project_id').primaryKey().references(() => projects.id, { onDelete: 'restrict' }),
  sceneCounter: integer('scene_counter').notNull().default(0),
  revisionCounter: integer('revision_counter').notNull().default(0),
});

export const projectMembers = pgTable('project_members', {
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  role: varchar('role').notNull(),
}, (t) => [
  { pk: { columns: [t.projectId, t.userId] } }
]);

export const revisions = pgTable('revisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  revisionNumber: integer('revision_number').notNull(),
  parentRevisionId: uuid('parent_revision_id'), // self reference defined later
  authorId: uuid('author_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  reason: varchar('reason').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [
  unique().on(t.projectId, t.revisionNumber),
  unique('revisions_id_proj_unq').on(t.id, t.projectId)
]);

export const operations = pgTable('operations', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  type: varchar('type').notNull(),
  payload: jsonb('payload').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
  revertedAt: timestamp('reverted_at'),
  status: varchar('status').notNull().default('pending'),
});

export const idempotencyKeys = pgTable('idempotency_keys', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  commandType: varchar('command_type', { length: 100 }).notNull(),
  clientActionId: uuid('client_action_id').notNull(),
  requestedBy: uuid('requested_by').notNull().references(() => users.id, { onDelete: 'restrict' }),
  requestHash: varchar('request_hash', { length: 256 }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('pending'),
  resultEntityType: varchar('result_entity_type', { length: 100 }),
  resultEntityId: uuid('result_entity_id'),
  resultRevisionId: uuid('result_revision_id'),
  responsePayload: jsonb('response_payload'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
}, (t) => [
  unique('idempotency_keys_unq').on(t.projectId, t.commandType, t.clientActionId)
]);

export const auditEvents = pgTable('audit_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  action: varchar('action').notNull(),
  details: jsonb('details').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
