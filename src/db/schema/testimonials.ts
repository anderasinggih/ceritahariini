import {
    boolean,
    index,
    int,
    mysqlTable,
    text,
    timestamp,
    varchar,
} from 'drizzle-orm/mysql-core';
import { users } from './auth';
import { invitations } from './invitations';

export const testimonials = mysqlTable(
    'testimonials',
    {
        id: int('id').primaryKey().autoincrement(),
        userId: int('user_id').references(() => users.id, { onDelete: 'set null' }),
        invitationId: int('invitation_id').references(() => invitations.id, { onDelete: 'set null' }),
        authorName: varchar('author_name', { length: 120 }).notNull(),
        authorRole: varchar('author_role', { length: 120 }),
        rating: int('rating').notNull().default(5),
        message: text('message').notNull(),
        isPublished: boolean('is_published').notNull().default(false),
        sortOrder: int('sort_order').notNull().default(0),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [
        index('testimonials_published_idx').on(t.isPublished),
        index('testimonials_user_idx').on(t.userId),
    ],
);
