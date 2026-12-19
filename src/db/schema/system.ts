import {
    index,
    int,
    json,
    mysqlEnum,
    mysqlTable,
    text,
    timestamp,
    varchar,
} from 'drizzle-orm/mysql-core';
import { users } from './auth';

export const appSettings = mysqlTable(
    'app_settings',
    {
        id: int('id').primaryKey().autoincrement(),
        settingKey: varchar('setting_key', { length: 80 }).notNull().unique(),
        settingGroup: varchar('setting_group', { length: 40 }).notNull(),
        label: varchar('label', { length: 140 }).notNull(),
        value: text('value').notNull(),
        valueType: mysqlEnum('value_type', ['string', 'text', 'integer', 'boolean'])
            .notNull()
            .default('string'),
        updatedBy: int('updated_by').references(() => users.id, { onDelete: 'set null' }),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('app_settings_group_idx').on(t.settingGroup)],
);

export const activityLogs = mysqlTable(
    'activity_logs',
    {
        id: int('id').primaryKey().autoincrement(),
        actorUserId: int('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
        module: varchar('module', { length: 48 }).notNull(),
        action: varchar('action', { length: 64 }).notNull(),
        entityType: varchar('entity_type', { length: 64 }).notNull(),
        entityId: varchar('entity_id', { length: 64 }).notNull(),
        summary: varchar('summary', { length: 255 }).notNull(),
        changesJson: json('changes_json').$type<Record<string, unknown> | null>(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (t) => [index('activity_logs_created_idx').on(t.createdAt)],
);
