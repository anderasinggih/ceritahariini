import type { Metadata } from 'next';
import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { themes } from '@/db/schema';
import { formatRupiah } from '@/lib/format';
import { SEO_APP_URL, SEO_SERVICE_PAGES } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Layanan Undangan Online Lengkap',
    description: 'Layanan pembuatan undangan online untuk pernikahan, acara keluarga, acara kantor, RSVP, QR check-in, dan distribusi WhatsApp personal.',
    alternates: { canonical: `${SEO_APP_URL}/layanan` },
};

export default async function LayananIndexPage() {
    const themeRows = await db
        .select({ basePrice: themes.basePrice })
        .from(themes)
        .where(eq(themes.isActive, true))
        .orderBy(asc(themes.basePrice))
        .limit(1);
    const minPrice = themeRows[0]?.basePrice ?? null;

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Layanan', item: `${SEO_APP_URL}/layanan` },
            ],
        },
        {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Layanan Undangan Online Cerita Hari Ini',
            provider: { '@type': 'Organization', name: 'Cerita Hari Ini', url: `${SEO_APP_URL}/` },
            areaServed: 'ID',
            url: `${SEO_APP_URL}/layanan`,
        },
    ];

    return (
        <SeoShell breadcrumbs={[{ label: 'Layanan' }]}>
            <JsonLd data={structuredData} />

            <div className="max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Layanan Undangan Online
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Pilih layanan yang paling sesuai kebutuhan acaramu{minPrice !== null ? `, mulai ${formatRupiah(minPrice)}` : ''}. Semua bisa dicoba susun gratis dulu sebelum aktivasi.
                </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SEO_SERVICE_PAGES.map((svc) => (
                    <Link
                        key={svc.slug}
                        href={`/layanan/${svc.slug}`}
                        className="flex flex-col justify-between rounded-2xl border border-cream-300/80 bg-white p-5 transition hover:border-crimson-300 hover:shadow-sm"
                    >
                        <div>
                            <h2 className="text-sm font-semibold text-cocoa-900">{svc.name}</h2>
                            <p className="mt-2 text-xs leading-relaxed text-cocoa-600">{svc.metaDescription}</p>
                        </div>
                        <span className="mt-4 text-xs font-semibold text-crimson-700">Lihat layanan →</span>
                    </Link>
                ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/register" className="ui-btn ui-btn-primary ui-btn-md px-6">
                    Buat Undangan Gratis
                </Link>
                <Link href="/harga" className="ui-btn ui-btn-secondary ui-btn-md px-6">
                    Lihat Daftar Harga
                </Link>
            </div>
        </SeoShell>
    );
}
