import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SEO_APP_URL, SEO_GUIDE_PAGES, findSeoEvent, findSeoGuide } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const guide = findSeoGuide(slug);
    if (!guide) {
        return { title: 'Panduan Tidak Ditemukan' };
    }
    return {
        title: guide.title,
        description: guide.metaDescription,
        alternates: { canonical: `${SEO_APP_URL}/panduan/${guide.slug}` },
    };
}

export default async function PanduanDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const guide = findSeoGuide(slug);
    if (!guide) {
        notFound();
    }
    const relatedEvent = findSeoEvent(guide.relatedEventSlug);

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Panduan', item: `${SEO_APP_URL}/panduan` },
                { '@type': 'ListItem', position: 3, name: guide.title, item: `${SEO_APP_URL}/panduan/${guide.slug}` },
            ],
        },
        {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: guide.title,
            description: guide.metaDescription,
            mainEntityOfPage: `${SEO_APP_URL}/panduan/${guide.slug}`,
            publisher: {
                '@type': 'Organization',
                name: 'Cerita Hari Ini',
                url: `${SEO_APP_URL}/`,
            },
        },
    ];

    return (
        <SeoShell breadcrumbs={[{ label: 'Panduan', href: '/panduan' }, { label: guide.category }]}>
            <JsonLd data={structuredData} />

            <article className="mx-auto max-w-3xl">
                <div className="flex items-center gap-2 text-xs text-cocoa-500">
                    <span className="font-semibold text-crimson-700">{guide.category}</span>
                    <span>•</span>
                    <span>{guide.readMinutes} menit baca</span>
                </div>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    {guide.title}
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-cocoa-600 sm:text-base">{guide.intro}</p>

                <div className="mt-8 space-y-7">
                    {guide.sections.map((sec) => (
                        <section key={sec.heading} className="space-y-3">
                            <h2 className="text-xl font-semibold text-cocoa-900">{sec.heading}</h2>
                            {sec.paragraphs.map((p) => (
                                <p key={p} className="text-sm leading-relaxed text-cocoa-700 sm:text-base">
                                    {p}
                                </p>
                            ))}
                            {sec.bullets && (
                                <ul className="space-y-2 rounded-2xl border border-cream-300/80 bg-crimson-50/35 p-5 text-sm text-cocoa-700">
                                    {sec.bullets.map((b) => (
                                        <li key={b} className="flex items-start gap-2">
                                            <span className="mt-0.5 text-crimson-700">•</span>
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>

                <div className="mt-10 rounded-3xl border border-cream-300 bg-crimson-50/50 p-6">
                    <h2 className="text-lg font-semibold text-cocoa-900">
                        Siap mencoba langsung?
                    </h2>
                    <p className="mt-1 text-sm text-cocoa-600">
                        Buat draft undanganmu gratis dulu. Bayar lewat QRIS hanya saat tampilan sudah pas dan siap dikirim.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <Link href="/register" className="ui-btn ui-btn-primary ui-btn-sm px-5">
                            Buat Undangan Gratis
                        </Link>
                        {relatedEvent && (
                            <Link href={`/acara/${relatedEvent.slug}`} className="ui-btn ui-btn-secondary ui-btn-sm px-5">
                                Tema {relatedEvent.name}
                            </Link>
                        )}
                    </div>
                </div>
            </article>

            <section className="mx-auto mt-12 max-w-3xl border-t border-cream-200 pt-8">
                <div className="text-xs font-semibold text-cocoa-500">Panduan lainnya</div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {SEO_GUIDE_PAGES.filter((g) => g.slug !== guide.slug).slice(0, 4).map((g) => (
                        <Link
                            key={g.slug}
                            href={`/panduan/${g.slug}`}
                            className="rounded-xl border border-cream-300/80 bg-white p-3.5 text-sm font-medium text-cocoa-800 transition hover:border-crimson-300 hover:text-crimson-700"
                        >
                            {g.title}
                        </Link>
                    ))}
                </div>
            </section>
        </SeoShell>
    );
}
