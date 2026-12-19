import {
    index,
    int,
    mysqlEnum,
    mysqlTable,
    text,
    timestamp,
} from 'drizzle-orm/mysql-core';
import { users } from './auth';

export const chatConversations = mysqlTable(
    'chat_conversations',
    {
        id: int('id').primaryKey().autoincrement(),
        userId: int('user_id')
            .notNull()
            .unique()
            .references(() => users.id, { onDelete: 'cascade' }),
        adminUnreadCount: int('admin_unread_count').notNull().default(0),
        customerUnreadCount: int('customer_unread_count').notNull().default(0),
        lastMessageAt: timestamp('last_message_at'),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('chat_conversations_last_idx').on(t.lastMessageAt)],
);

export const chatMessages = mysqlTable(
    'chat_messages',
    {
        id: int('id').primaryKey().autoincrement(),
        conversationId: int('conversation_id')
            .notNull()
            .references(() => chatConversations.id, { onDelete: 'cascade' }),
        senderId: int('sender_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        senderRole: mysqlEnum('sender_role', ['customer', 'admin']).notNull(),
        body: text('body').notNull(),
        readAt: timestamp('read_at'),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (t) => [index('chat_messages_conv_idx').on(t.conversationId, t.createdAt)],
);
