import {
    boolean,
    index,
    int,
    json,
    mysqlTable,
    text,
    timestamp,
    varchar,
} from 'drizzle-orm/mysql-core';

export const photographers = mysqlTable(
    'photographers',
    {
        id: int('id').primaryKey().autoincrement(),
        name: varchar('name', { length: 140 }).notNull(),
        slug: varchar('slug', { length: 140 }).notNull().unique(),
        area: varchar('area', { length: 100 }).notNull(),
        specialty: varchar('specialty', { length: 120 }),
        priceStartLabel: varchar('price_start_label', { length: 80 }),
        bio: text('bio'),
        whatsapp: varchar('whatsapp', { length: 20 }),
        instagramHandle: varchar('instagram_handle', { length: 80 }),
        instagramEmbedUrls: json('instagram_embed_urls').$type<string[]>().notNull(),
        coverImagePath: varchar('cover_image_path', { length: 255 }),
        sortOrder: int('sort_order').notNull().default(0),
        isPublished: boolean('is_published').notNull().default(true),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [index('photographers_pub_area_sort_idx').on(t.isPublished, t.area, t.sortOrder)],
);
