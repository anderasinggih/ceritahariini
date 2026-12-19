import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { themes } from '@/db/schema';
import { formatRupiah } from '@/lib/format';
import { SEO_APP_URL, SEO_SERVICE_PAGES, findSeoEvent, findSeoService } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const page = findSeoService(slug);
    if (!page) {
        return { title: 'Layanan Tidak Ditemukan' };
    }
    return {
        title: page.title,
        description: page.metaDescription,
        alternates: { canonical: `${SEO_APP_URL}/layanan/${page.slug}` },
    };
}

export default async function LayananDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const page = findSeoService(slug);
    if (!page) {
        notFound();
    }

    const themeRows = await db
        .select({ basePrice: themes.basePrice })
        .from(themes)
        .where(eq(themes.isActive, true))
        .orderBy(asc(themes.basePrice))
        .limit(1);
    const minPrice = themeRows[0]?.basePrice ?? null;
    const relatedEvent = findSeoEvent(page.relatedEventSlug);

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Layanan', item: `${SEO_APP_URL}/layanan` },
                { '@type': 'ListItem', position: 3, name: page.name, item: `${SEO_APP_URL}/layanan/${page.slug}` },
            ],
        },
        {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: page.title,
            description: page.metaDescription,
            provider: { '@type': 'Organization', name: 'Cerita Hari Ini', url: `${SEO_APP_URL}/` },
            areaServed: 'ID',
            url: `${SEO_APP_URL}/layanan/${page.slug}`,
            ...(minPrice !== null
                ? {
                      offers: {
                          '@type': 'Offer',
                          priceCurrency: 'IDR',
                          price: minPrice,
                          availability: 'https://schema.org/InStock',
                      },
                  }
                : {}),
        },
        ...(page.faqs.length > 0
            ? [
                  {
                      '@context': 'https://schema.org',
                      '@type': 'FAQPage',
                      mainEntity: page.faqs.map((f) => ({
                          '@type': 'Question',
                          name: f.q,
                          acceptedAnswer: { '@type': 'Answer', text: f.a },
                      })),
                  },
              ]
            : []),
    ];

    return (
        <SeoShell breadcrumbs={[{ label: 'Layanan', href: '/layanan' }, { label: page.name }]}>
            <JsonLd data={structuredData} />

            <div className="max-w-3xl space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    {page.title}
                </h1>
                <p className="text-sm leading-relaxed text-cocoa-600 sm:text-base">{page.intro}</p>
                {minPrice !== null && (
                    <div className="text-sm font-medium text-crimson-700">
                        Harga mulai {formatRupiah(minPrice)} per undangan (draft gratis sebelum bayar).
                    </div>
                )}
                <div className="flex flex-wrap gap-3 pt-2">
                    <Link href="/register" className="ui-btn ui-btn-primary ui-btn-md px-6">
                        Buat Undangan Gratis
                    </Link>
                    <Link href="/tema" className="ui-btn ui-btn-secondary ui-btn-md px-6">
                        Pilih Tema
                    </Link>
                    {relatedEvent && (
                        <Link href={`/acara/${relatedEvent.slug}`} className="ui-btn ui-btn-secondary ui-btn-md px-6">
                            Lihat {relatedEvent.name}
                        </Link>
                    )}
                </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-cream-300/80 bg-white p-6">
                    <h2 className="text-base font-semibold text-cocoa-900">Yang kamu dapatkan</h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-cocoa-700">
                        {page.deliverables.map((d) => (
                            <li key={d} className="flex items-start gap-2">
                                <span className="mt-0.5 text-crimson-700">•</span>
                                <span>{d}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rounded-2xl border border-cream-300/80 bg-crimson-50/40 p-6">
                    <h2 className="text-base font-semibold text-cocoa-900">Cocok untuk</h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-cocoa-700">
                        {page.idealFor.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                                <span className="mt-0.5 text-crimson-700">•</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {page.faqs.length > 0 && (
                <section className="mt-10 rounded-2xl border border-cream-300/80 bg-white p-6">
                    <h2 className="text-lg font-semibold text-cocoa-900">Pertanyaan umum</h2>
                    <div className="mt-4 divide-y divide-cream-200">
                        {page.faqs.map((f) => (
                            <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                                <div className="text-sm font-semibold text-cocoa-900">{f.q}</div>
                                <p className="mt-1 text-sm leading-relaxed text-cocoa-600">{f.a}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="mt-10 border-t border-cream-200 pt-8">
                <div className="text-xs font-semibold text-cocoa-500">Layanan lainnya</div>
                <div className="mt-3 flex flex-wrap gap-2">
                    {SEO_SERVICE_PAGES.filter((s) => s.slug !== page.slug).map((s) => (
                        <Link key={s.slug} href={`/layanan/${s.slug}`} className="rounded-full bg-crimson-50 px-3.5 py-1.5 text-xs font-medium text-cocoa-700 hover:bg-crimson-100">
                            {s.name}
                        </Link>
                    ))}
                </div>
            </section>
        </SeoShell>
    );
}
