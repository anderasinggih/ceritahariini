import {
    boolean,
    index,
    int,
    mysqlEnum,
    mysqlTable,
    timestamp,
    varchar,
} from 'drizzle-orm/mysql-core';

export const users = mysqlTable(
    'users',
    {
        id: int('id').primaryKey().autoincrement(),
        name: varchar('name', { length: 120 }).notNull(),
        email: varchar('email', { length: 160 }).notNull().unique(),
        phone: varchar('phone', { length: 20 }),
        passwordHash: varchar('password_hash', { length: 255 }).notNull(),
        role: mysqlEnum('role', ['admin', 'customer']).notNull().default('customer'),
        crmStage: mysqlEnum('crm_stage', ['baru', 'prospek', 'aktif', 'prioritas', 'tidak_aktif'])
            .notNull()
            .default('baru'),
        crmNote: varchar('crm_note', { length: 300 }),
        isActive: boolean('is_active').notNull().default(true),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('users_role_idx').on(t.role)],
);

export const sessions = mysqlTable(
    'sessions',
    {
        id: varchar('id', { length: 64 }).primaryKey(),
        userId: int('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        userAgent: varchar('user_agent', { length: 255 }),
        ipAddress: varchar('ip_address', { length: 64 }),
        expiresAt: timestamp('expires_at').notNull(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (t) => [index('sessions_user_idx').on(t.userId), index('sessions_expires_idx').on(t.expiresAt)],
);
