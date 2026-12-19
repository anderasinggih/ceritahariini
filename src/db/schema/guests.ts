import {
    boolean,
    index,
    int,
    mysqlEnum,
    mysqlTable,
    text,
    timestamp,
    uniqueIndex,
    varchar,
} from 'drizzle-orm/mysql-core';
import { invitations } from './invitations';

export const guests = mysqlTable(
    'guests',
    {
        id: int('id').primaryKey().autoincrement(),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        name: varchar('name', { length: 140 }).notNull(),
        slugToken: varchar('slug_token', { length: 140 }).notNull(),
        phone: varchar('phone', { length: 20 }),
        groupLabel: varchar('group_label', { length: 80 }),
        quota: int('quota').notNull().default(1),
        rsvpStatus: mysqlEnum('rsvp_status', ['pending', 'attending', 'declined'])
            .notNull()
            .default('pending'),
        attendingCount: int('attending_count').notNull().default(0),
        rsvpSession: varchar('rsvp_session', { length: 80 }),
        rsvpNote: varchar('rsvp_note', { length: 300 }),
        rsvpAt: timestamp('rsvp_at'),
        waSentAt: timestamp('wa_sent_at'),
        checkedInAt: timestamp('checked_in_at'),
        checkinToken: varchar('checkin_token', { length: 64 }).notNull().unique(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [
        uniqueIndex('guests_inv_slug_unique').on(t.invitationId, t.slugToken),
        index('guests_inv_status_idx').on(t.invitationId, t.rsvpStatus),
    ],
);

export const wishes = mysqlTable(
    'wishes',
    {
        id: int('id').primaryKey().autoincrement(),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        guestId: int('guest_id').references(() => guests.id, { onDelete: 'set null' }),
        visitorHash: varchar('visitor_hash', { length: 64 }),
        senderName: varchar('sender_name', { length: 120 }).notNull(),
        message: text('message').notNull(),
        isApproved: boolean('is_approved').notNull().default(true),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (t) => [
        index('wishes_inv_approved_idx').on(t.invitationId, t.isApproved),
        index('wishes_inv_visitor_idx').on(t.invitationId, t.visitorHash),
        index('wishes_inv_guest_idx').on(t.invitationId, t.guestId),
    ],
);

export const wishReactions = mysqlTable(
    'wish_reactions',
    {
        id: int('id').primaryKey().autoincrement(),
        wishId: int('wish_id')
            .notNull()
            .references(() => wishes.id, { onDelete: 'cascade' }),
        emoji: varchar('emoji', { length: 24 }).notNull(),
        visitorHash: varchar('visitor_hash', { length: 64 }).notNull(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('wish_reactions_unique').on(t.wishId, t.emoji, t.visitorHash),
    ],
);
