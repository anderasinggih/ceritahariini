import type { Metadata } from 'next';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { photographers } from '@/db/schema';
import { mediaUrl } from '@/lib/format';
import { SEO_APP_URL } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';
import { PhotographerCatalogClient } from '@/components/public/PhotographerCatalogClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Rekomendasi Fotografer Acara & Pernikahan',
    description: 'Temukan rekomendasi fotografer pernikahan, prewedding, lamaran, dan acara keluarga lengkap dengan area layanan, portofolio Instagram, dan kontak WhatsApp.',
    alternates: { canonical: `${SEO_APP_URL}/fotografer` },
};

export default async function FotograferIndexPage() {
    const rows = await db
        .select()
        .from(photographers)
        .where(eq(photographers.isPublished, true))
        .orderBy(asc(photographers.sortOrder), desc(photographers.id));

    const breadcrumbLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Fotografer', item: `${SEO_APP_URL}/fotografer` },
        ],
    };

    return (
        <SeoShell breadcrumbs={[{ label: 'Fotografer' }]}>
            <JsonLd data={breadcrumbLd} />
            <div className="mb-8 max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Rekomendasi Fotografer
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Pilihan fotografer dan studio berdasarkan area layanan, lengkap dengan pratinjau portofolio Instagram dan kontak langsung.
                </p>
            </div>

            <PhotographerCatalogClient
                items={rows.map((p) => ({
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    area: p.area,
                    specialty: p.specialty,
                    priceStartLabel: p.priceStartLabel,
                    whatsapp: p.whatsapp,
                    instagramHandle: p.instagramHandle,
                    embedCount: Array.isArray(p.instagramEmbedUrls) ? p.instagramEmbedUrls.length : 0,
                    coverUrl: mediaUrl(p.coverImagePath),
                }))}
            />
        </SeoShell>
    );
}
