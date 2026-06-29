import { pgTable, uuid, varchar, timestamp, unique } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(), // Will be overridden by DB trigger/default in migrations to use v7
  email: varchar('email').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const authIdentities = pgTable('auth_identities', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  provider: varchar('provider').notNull(),
  providerId: varchar('provider_id').notNull(),
}, (t) => [
  unique().on(t.provider, t.providerId),
]);
