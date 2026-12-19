import {
    bigint,
    boolean,
    index,
    int,
    json,
    mysqlEnum,
    mysqlTable,
    primaryKey,
    timestamp,
    varchar,
} from 'drizzle-orm/mysql-core';

export interface DefaultSectionSpec {
    key: string;
    title: string;
    enabled: boolean;
}

export const eventTypes = mysqlTable(
    'event_types',
    {
        id: int('id').primaryKey().autoincrement(),
        code: varchar('code', { length: 48 }).notNull().unique(),
        name: varchar('name', { length: 120 }).notNull(),
        slug: varchar('slug', { length: 120 }).notNull().unique(),
        description: varchar('description', { length: 255 }),
        defaultSectionsJson: json('default_sections_json').$type<DefaultSectionSpec[]>().notNull(),
        isActive: boolean('is_active').notNull().default(true),
        sortOrder: int('sort_order').notNull().default(0),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('event_types_active_idx').on(t.isActive)],
);

export const themes = mysqlTable(
    'themes',
    {
        id: int('id').primaryKey().autoincrement(),
        code: varchar('code', { length: 48 }).notNull().unique(),
        name: varchar('name', { length: 120 }).notNull(),
        slug: varchar('slug', { length: 120 }).notNull().unique(),
        eventTypeId: int('event_type_id').references(() => eventTypes.id, { onDelete: 'set null' }),
        previewImagePath: varchar('preview_image_path', { length: 255 }),
        styleToken: varchar('style_token', { length: 64 }).notNull(),
        layoutStyle: varchar('layout_style', { length: 32 }).notNull().default('editorial'),
        openingVariant: varchar('opening_variant', { length: 32 }).notNull().default('envelope'),
        overlayVariant: varchar('overlay_variant', { length: 32 }).notNull().default('none'),
        sectionOrderJson: json('section_order_json').$type<string[] | null>(),
        slideBgMode: varchar('slide_bg_mode', { length: 32 }).notNull().default('photo_alternate'),
        ribbonVariant: varchar('ribbon_variant', { length: 32 }).notNull().default('none'),
        coverLayout: varchar('cover_layout', { length: 32 }).notNull().default('full_bleed'),
        cardElevation: varchar('card_elevation', { length: 32 }).notNull().default('soft'),
        animationVariant: varchar('animation_variant', { length: 32 }).notNull().default('fade_up'),
        mapStyleVariant: varchar('map_style_variant', { length: 32 }).notNull().default('crimson'),
        navigationMode: varchar('navigation_mode', { length: 16 }).notNull().default('scroll'),
        basePrice: bigint('base_price', { mode: 'number' }).notNull().default(0),
        strikePrice: bigint('strike_price', { mode: 'number' }),
        photoPrice: bigint('photo_price', { mode: 'number' }).notNull().default(0),
        videoPrice: bigint('video_price', { mode: 'number' }).notNull().default(0),
        isActive: boolean('is_active').notNull().default(true),
        sortOrder: int('sort_order').notNull().default(0),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('themes_active_idx').on(t.isActive)],
);

export const packages = mysqlTable(
    'packages',
    {
        id: int('id').primaryKey().autoincrement(),
        code: varchar('code', { length: 48 }).notNull().unique(),
        name: varchar('name', { length: 120 }).notNull(),
        slug: varchar('slug', { length: 120 }).notNull().unique(),
        tagline: varchar('tagline', { length: 200 }).notNull(),
        price: bigint('price', { mode: 'number' }).notNull(),
        activeDays: int('active_days'),
        maxGuests: int('max_guests'),
        maxGalleryPhotos: int('max_gallery_photos').notNull().default(0),
        allowCustomMusic: boolean('allow_custom_music').notNull().default(false),
        allowYoutubeMusic: boolean('allow_youtube_music').notNull().default(true),
        allowCoverVideo: boolean('allow_cover_video').notNull().default(false),
        allowRsvp: boolean('allow_rsvp').notNull().default(true),
        allowDigitalGift: boolean('allow_digital_gift').notNull().default(true),
        allowQrCheckin: boolean('allow_qr_checkin').notNull().default(false),
        removeBranding: boolean('remove_branding').notNull().default(false),
        isFeatured: boolean('is_featured').notNull().default(false),
        isActive: boolean('is_active').notNull().default(true),
        sortOrder: int('sort_order').notNull().default(0),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('packages_active_idx').on(t.isActive)],
);

export const promos = mysqlTable(
    'promos',
    {
        id: int('id').primaryKey().autoincrement(),
        code: varchar('code', { length: 48 }).notNull().unique(),
        name: varchar('name', { length: 120 }).notNull(),
        description: varchar('description', { length: 255 }),
        discountType: mysqlEnum('discount_type', ['percent', 'fixed']).notNull(),
        discountValue: bigint('discount_value', { mode: 'number' }).notNull(),
        minOrderAmount: bigint('min_order_amount', { mode: 'number' }).notNull().default(0),
        maxDiscountAmount: bigint('max_discount_amount', { mode: 'number' }),
        strikePrice: bigint('strike_price', { mode: 'number' }),
        applyMode: mysqlEnum('apply_mode', ['coupon', 'auto_discount']).notNull().default('coupon'),
        appliesToAll: boolean('applies_to_all').notNull().default(true),
        usageLimit: int('usage_limit'),
        usedCount: int('used_count').notNull().default(0),
        startsAt: timestamp('starts_at'),
        endsAt: timestamp('ends_at'),
        isActive: boolean('is_active').notNull().default(true),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('promos_active_idx').on(t.isActive)],
);

export const promoThemes = mysqlTable(
    'promo_themes',
    {
        promoId: int('promo_id')
            .notNull()
            .references(() => promos.id, { onDelete: 'cascade' }),
        themeId: int('theme_id')
            .notNull()
            .references(() => themes.id, { onDelete: 'cascade' }),
    },
    (t) => [
        primaryKey({ columns: [t.promoId, t.themeId] }),
        index('promo_themes_theme_idx').on(t.themeId),
    ],
);

export const musicTracks = mysqlTable(
    'music_tracks',
    {
        id: int('id').primaryKey().autoincrement(),
        title: varchar('title', { length: 140 }).notNull(),
        artist: varchar('artist', { length: 120 }).notNull(),
        filePath: varchar('file_path', { length: 255 }),
        youtubeUrl: varchar('youtube_url', { length: 255 }),
        startSeconds: int('start_seconds').notNull().default(0),
        isActive: boolean('is_active').notNull().default(true),
        sortOrder: int('sort_order').notNull().default(0),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('music_tracks_active_idx').on(t.isActive)],
);
