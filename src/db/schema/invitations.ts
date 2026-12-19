import {
    boolean,
    date,
    decimal,
    index,
    int,
    json,
    mysqlEnum,
    mysqlTable,
    text,
    timestamp,
    uniqueIndex,
    varchar,
} from 'drizzle-orm/mysql-core';
import { users } from './auth';
import { eventTypes, musicTracks, packages, themes } from './catalog';

export const invitations = mysqlTable(
    'invitations',
    {
        id: int('id').primaryKey().autoincrement(),
        userId: int('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        eventTypeId: int('event_type_id')
            .notNull()
            .references(() => eventTypes.id, { onDelete: 'restrict' }),
        themeId: int('theme_id')
            .notNull()
            .references(() => themes.id, { onDelete: 'restrict' }),
        packageId: int('package_id').references(() => packages.id, { onDelete: 'set null' }),
        musicTrackId: int('music_track_id').references(() => musicTracks.id, { onDelete: 'set null' }),
        slug: varchar('slug', { length: 120 }).notNull().unique(),
        title: varchar('title', { length: 160 }).notNull(),
        eventDate: date('event_date', { mode: 'string' }),
        timezone: varchar('timezone', { length: 48 }).notNull().default('Asia/Jakarta'),
        coverImagePath: varchar('cover_image_path', { length: 255 }),
        ogCoverPath: varchar('og_cover_path', { length: 255 }),
        coverVideoPath: varchar('cover_video_path', { length: 255 }),
        customMusicPath: varchar('custom_music_path', { length: 255 }),
        youtubeMusicUrl: varchar('youtube_music_url', { length: 255 }),
        youtubeMusicStartSeconds: int('youtube_music_start_seconds').notNull().default(0),
        status: mysqlEnum('status', ['draft', 'pending_payment', 'active', 'expired', 'suspended'])
            .notNull()
            .default('draft'),
        publishedAt: timestamp('published_at'),
        expiresAt: timestamp('expires_at'),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [
        index('invitations_user_idx').on(t.userId),
        index('invitations_status_idx').on(t.status),
    ],
);

export const invitationSections = mysqlTable(
    'invitation_sections',
    {
        id: int('id').primaryKey().autoincrement(),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        sectionKey: varchar('section_key', { length: 40 }).notNull(),
        title: varchar('title', { length: 120 }).notNull(),
        isEnabled: boolean('is_enabled').notNull().default(true),
        sortOrder: int('sort_order').notNull().default(0),
        contentJson: json('content_json').$type<Record<string, string>>().notNull(),
    },
    (t) => [
        uniqueIndex('invitation_sections_unique').on(t.invitationId, t.sectionKey),
    ],
);

export const invitationEvents = mysqlTable(
    'invitation_events',
    {
        id: int('id').primaryKey().autoincrement(),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        name: varchar('name', { length: 120 }).notNull(),
        eventDate: date('event_date', { mode: 'string' }).notNull(),
        startTime: varchar('start_time', { length: 16 }).notNull(),
        endTime: varchar('end_time', { length: 16 }),
        venueName: varchar('venue_name', { length: 160 }).notNull(),
        venueAddress: text('venue_address').notNull(),
        mapUrl: varchar('map_url', { length: 500 }),
        latitude: decimal('latitude', { precision: 10, scale: 7 }),
        longitude: decimal('longitude', { precision: 10, scale: 7 }),
        sortOrder: int('sort_order').notNull().default(0),
    },
    (t) => [index('invitation_events_inv_idx').on(t.invitationId)],
);

export const invitationGalleries = mysqlTable(
    'invitation_galleries',
    {
        id: int('id').primaryKey().autoincrement(),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        imagePath: varchar('image_path', { length: 255 }).notNull(),
        caption: varchar('caption', { length: 180 }),
        sortOrder: int('sort_order').notNull().default(0),
    },
    (t) => [index('invitation_galleries_inv_idx').on(t.invitationId)],
);

export const invitationGifts = mysqlTable(
    'invitation_gifts',
    {
        id: int('id').primaryKey().autoincrement(),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        type: mysqlEnum('type', ['bank', 'ewallet', 'qris', 'address']).notNull(),
        providerName: varchar('provider_name', { length: 100 }).notNull(),
        accountNumber: varchar('account_number', { length: 255 }).notNull(),
        accountHolder: varchar('account_holder', { length: 140 }).notNull(),
        qrisImagePath: varchar('qris_image_path', { length: 255 }),
        sortOrder: int('sort_order').notNull().default(0),
    },
    (t) => [index('invitation_gifts_inv_idx').on(t.invitationId)],
);
