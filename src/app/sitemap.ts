import type { MetadataRoute } from 'next';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { photographers, themes } from '@/db/schema';
import {
    SEO_APP_URL,
    SEO_EVENT_PAGES,
    SEO_FEATURE_PAGES,
    SEO_GUIDE_PAGES,
    SEO_SERVICE_PAGES,
} from '@/lib/seo-content';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();
    const [themeRows, photographerRows] = await Promise.all([
        db
            .select({ slug: themes.slug, updatedAt: themes.updatedAt })
            .from(themes)
            .where(eq(themes.isActive, true))
            .orderBy(asc(themes.sortOrder)),
        db
            .select({ slug: photographers.slug, updatedAt: photographers.updatedAt })
            .from(photographers)
            .where(eq(photographers.isPublished, true))
            .orderBy(asc(photographers.sortOrder)),
    ]);

    const staticEntries: MetadataRoute.Sitemap = [
        { url: `${SEO_APP_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
        { url: `${SEO_APP_URL}/layanan`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${SEO_APP_URL}/tema`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${SEO_APP_URL}/acara`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${SEO_APP_URL}/fitur`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
        { url: `${SEO_APP_URL}/panduan`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${SEO_APP_URL}/fotografer`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${SEO_APP_URL}/harga`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${SEO_APP_URL}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ];

    const themeEntries: MetadataRoute.Sitemap = themeRows.map((t) => ({
        url: `${SEO_APP_URL}/tema/${t.slug}`,
        lastModified: t.updatedAt ?? now,
        changeFrequency: 'weekly',
        priority: 0.8,
    }));

    const demoEntries: MetadataRoute.Sitemap = themeRows.map((t) => ({
        url: `${SEO_APP_URL}/demo/${t.slug}`,
        lastModified: t.updatedAt ?? now,
        changeFrequency: 'monthly',
        priority: 0.7,
    }));

    const eventEntries: MetadataRoute.Sitemap = SEO_EVENT_PAGES.map((e) => ({
        url: `${SEO_APP_URL}/acara/${e.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.85,
    }));

    const featureEntries: MetadataRoute.Sitemap = SEO_FEATURE_PAGES.map((f) => ({
        url: `${SEO_APP_URL}/fitur/${f.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
    }));

    const guideEntries: MetadataRoute.Sitemap = SEO_GUIDE_PAGES.map((g) => ({
        url: `${SEO_APP_URL}/panduan/${g.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
    }));

    const serviceEntries: MetadataRoute.Sitemap = SEO_SERVICE_PAGES.map((s) => ({
        url: `${SEO_APP_URL}/layanan/${s.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.85,
    }));

    const photographerEntries: MetadataRoute.Sitemap = photographerRows.map((p) => ({
        url: `${SEO_APP_URL}/fotografer/${p.slug}`,
        lastModified: p.updatedAt ?? now,
        changeFrequency: 'weekly',
        priority: 0.8,
    }));

    return [
        ...staticEntries,
        ...serviceEntries,
        ...themeEntries,
        ...demoEntries,
        ...eventEntries,
        ...featureEntries,
        ...guideEntries,
        ...photographerEntries,
    ];
}
