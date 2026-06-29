import { pgTable, uuid, varchar, timestamp, integer, unique, jsonb } from 'drizzle-orm/pg-core';
import { users } from './auth';

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name').notNull(),
  currentRevisionId: uuid('current_revision_id'), // fk defined in sql
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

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
  unique().on(t.projectId, t.revisionNumber)
]);

export const auditEvents = pgTable('audit_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  action: varchar('action').notNull(),
  details: jsonb('details').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
