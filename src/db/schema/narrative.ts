import { pgTable, uuid, varchar, timestamp, integer, text, jsonb, unique } from 'drizzle-orm/pg-core';
import { projects, revisions } from './core';

export const characters = pgTable('characters', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => ({
  unqIdProj: unique('characters_id_proj_unq').on(t.id, t.projectId)
}));

export const characterVersions = pgTable('character_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  characterId: uuid('character_id').notNull().references(() => characters.id, { onDelete: 'restrict' }),
  revisionId: uuid('revision_id').notNull().references(() => revisions.id, { onDelete: 'restrict' }),
  name: varchar('name').notNull(),
  role: varchar('role').notNull(),
  description: text('description'),
});

export const characterFacts = pgTable('character_facts', {
  id: uuid('id').primaryKey().defaultRandom(),
  characterId: uuid('character_id').notNull().references(() => characters.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const characterFactVersions = pgTable('character_fact_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  factId: uuid('fact_id').notNull().references(() => characterFacts.id, { onDelete: 'restrict' }),
  revisionId: uuid('revision_id').notNull().references(() => revisions.id, { onDelete: 'restrict' }),
  factText: text('fact_text').notNull(),
});

export const scenes = pgTable('scenes', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'restrict' }),
  sceneCode: varchar('scene_code').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const sceneVersions = pgTable('scene_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  sceneId: uuid('scene_id').notNull().references(() => scenes.id, { onDelete: 'restrict' }),
  revisionId: uuid('revision_id').notNull().references(() => revisions.id, { onDelete: 'restrict' }),
  position: integer('position').notNull(),
  heading: varchar('heading').notNull(),
  summary: text('summary'),
  content: jsonb('content'),
});
