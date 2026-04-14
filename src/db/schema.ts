import { relations } from 'drizzle-orm';
import {
    integer,
    pgTable,
    varchar,
    serial,
    timestamp,
} from 'drizzle-orm/pg-core';

export const tenants = pgTable('tenants', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    address: varchar('address', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    firstName: varchar('first_name', { length: 255 }).notNull(),
    lastName: varchar('last_name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    password: varchar('password', { length: 255 }).notNull(),
    role: varchar('role', { length: 50 }).notNull(),
    tenantId: integer('tenant_id').references(() => tenants.id, {
        onDelete: 'set default',
    }),
});

export const refreshTokens = pgTable('refreshTokens', {
    id: serial('id').primaryKey(),
    expiresAt: timestamp('expires_at').notNull(),
    userId: integer('user_id')
        .notNull()
        .references(() => users.id, {
            onDelete: 'cascade',
        }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
    tenant: one(tenants, {
        fields: [users.tenantId],
        references: [tenants.id],
    }),
}));
