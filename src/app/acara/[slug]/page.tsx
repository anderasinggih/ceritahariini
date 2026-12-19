import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, themes } from '@/db/schema';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { formatRupiah, mediaUrl } from '@/lib/format';
import { SEO_APP_URL, SEO_EVENT_PAGES, findSeoEvent } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';
import { ThemeCoverArt } from '@/components/landing/ThemeCoverArt';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const page = findSeoEvent(slug);
    if (!page) {
        return { title: 'Acara Tidak Ditemukan' };
    }
    return {
        title: page.title,
        description: page.metaDescription,
        alternates: { canonical: `${SEO_APP_URL}/acara/${page.slug}` },
    };
}

export default async function AcaraDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const page = findSeoEvent(slug);
    if (!page) {
        notFound();
    }

    const [etRows, themeRows] = await Promise.all([
        db.select().from(eventTypes).where(eq(eventTypes.code, page.eventTypeCode)).limit(1),
        db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.sortOrder)),
    ]);
    const matchingEt = etRows[0];
    const matchedThemes = matchingEt
        ? themeRows.filter((t) => t.eventTypeId === matchingEt.id).slice(0, 8)
        : themeRows.slice(0, 8);
    const displayThemes = matchedThemes.length > 0 ? matchedThemes : themeRows.slice(0, 4);
    const preview = cardPreviewForEventCode(page.eventTypeCode);

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Acara', item: `${SEO_APP_URL}/acara` },
                { '@type': 'ListItem', position: 3, name: page.name, item: `${SEO_APP_URL}/acara/${page.slug}` },
            ],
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
        <SeoShell breadcrumbs={[{ label: 'Acara', href: '/acara' }, { label: page.name }]}>
            <JsonLd data={structuredData} />

            <div className="max-w-3xl space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    {page.title}
                </h1>
                <p className="text-sm leading-relaxed text-cocoa-600 sm:text-base">{page.intro}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                    <Link href="/register" className="ui-btn ui-btn-primary ui-btn-md px-6">
                        Buat Undangan Gratis
                    </Link>
                    <Link href="/tema" className="ui-btn ui-btn-secondary ui-btn-md px-6">
                        Jelajahi Tema
                    </Link>
                </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-cream-300/80 bg-white p-6">
                    <h2 className="text-base font-semibold text-cocoa-900">Keunggulan untuk {page.name}</h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-cocoa-700">
                        {page.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                                <span className="mt-0.5 text-crimson-700">•</span>
                                <span>{h}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rounded-2xl border border-cream-300/80 bg-crimson-50/40 p-6">
                    <h2 className="text-base font-semibold text-cocoa-900">Susunan halaman siap isi</h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {page.sectionsPreview.map((sec) => (
                            <span key={sec} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-cocoa-700 ring-1 ring-cream-300">
                                {sec}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <section className="mt-12">
                <h2 className="text-xl font-semibold text-cocoa-900">Pilihan tema untuk {page.name}</h2>
                <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {displayThemes.map((t) => (
                        <Link
                            key={t.id}
                            href={`/tema/${t.slug}`}
                            className={`${t.styleToken} overflow-hidden rounded-2xl border border-cream-300/80 bg-white transition hover:border-crimson-300`}
                        >
                            <div className="relative aspect-[4/5] w-full overflow-hidden">
                                <ThemeCoverArt
                                    theme={{
                                        name: t.name,
                                        styleToken: t.styleToken,
                                        layoutStyle: t.layoutStyle,
                                        previewUrl: mediaUrl(t.previewImagePath),
                                        previewTitle: preview.title,
                                        previewSubtitle: preview.subtitle,
                                        previewBadge: preview.badge,
                                    }}
                                />
                            </div>
                            <div className="p-3">
                                <div className="truncate text-sm font-semibold text-cocoa-900">{t.name}</div>
                                <div className="mt-0.5 text-xs font-medium text-crimson-700 tabular-nums">{formatRupiah(t.basePrice)}</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {page.faqs.length > 0 && (
                <section className="mt-12 rounded-2xl border border-cream-300/80 bg-white p-6">
                    <h2 className="text-lg font-semibold text-cocoa-900">Pertanyaan seputar undangan {page.name.toLowerCase()}</h2>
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
                <div className="text-xs font-semibold text-cocoa-500">Lihat jenis acara lainnya</div>
                <div className="mt-3 flex flex-wrap gap-2">
                    {SEO_EVENT_PAGES.filter((e) => e.slug !== page.slug).map((e) => (
                        <Link key={e.slug} href={`/acara/${e.slug}`} className="rounded-full bg-crimson-50 px-3.5 py-1.5 text-xs font-medium text-cocoa-700 hover:bg-crimson-100">
                            {e.name}
                        </Link>
                    ))}
                </div>
            </section>
        </SeoShell>
    );
}
