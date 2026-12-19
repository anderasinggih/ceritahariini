import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SEO_APP_URL, SEO_FEATURE_PAGES, findSeoFeature } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const page = findSeoFeature(slug);
    if (!page) {
        return { title: 'Fitur Tidak Ditemukan' };
    }
    return {
        title: page.title,
        description: page.metaDescription,
        alternates: { canonical: `${SEO_APP_URL}/fitur/${page.slug}` },
    };
}

export default async function FiturDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const page = findSeoFeature(slug);
    if (!page) {
        notFound();
    }

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Fitur', item: `${SEO_APP_URL}/fitur` },
                { '@type': 'ListItem', position: 3, name: page.name, item: `${SEO_APP_URL}/fitur/${page.slug}` },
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
        <SeoShell breadcrumbs={[{ label: 'Fitur', href: '/fitur' }, { label: page.name }]}>
            <JsonLd data={structuredData} />

            <div className="max-w-3xl space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    {page.title}
                </h1>
                <p className="text-sm leading-relaxed text-cocoa-600 sm:text-base">{page.intro}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                    <Link href="/register" className="ui-btn ui-btn-primary ui-btn-md px-6">
                        Coba Gratis
                    </Link>
                    <Link href="/tema" className="ui-btn ui-btn-secondary ui-btn-md px-6">
                        Lihat Tema
                    </Link>
                </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-cream-300/80 bg-white p-6">
                    <h2 className="text-base font-semibold text-cocoa-900">Manfaat utama</h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-cocoa-700">
                        {page.benefits.map((b) => (
                            <li key={b} className="flex items-start gap-2">
                                <span className="mt-0.5 text-crimson-700">•</span>
                                <span>{b}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rounded-2xl border border-cream-300/80 bg-crimson-50/40 p-6">
                    <h2 className="text-base font-semibold text-cocoa-900">Cara kerja</h2>
                    <ol className="mt-4 space-y-2.5 text-sm text-cocoa-700">
                        {page.howItWorks.map((step, i) => (
                            <li key={step} className="flex items-start gap-2.5">
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-crimson-700 text-[11px] font-semibold text-white">
                                    {i + 1}
                                </span>
                                <span>{step}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>

            <section className="mt-10 border-t border-cream-200 pt-8">
                <div className="text-xs font-semibold text-cocoa-500">Fitur lainnya</div>
                <div className="mt-3 flex flex-wrap gap-2">
                    {SEO_FEATURE_PAGES.filter((f) => f.slug !== page.slug).map((f) => (
                        <Link key={f.slug} href={`/fitur/${f.slug}`} className="rounded-full bg-crimson-50 px-3.5 py-1.5 text-xs font-medium text-cocoa-700 hover:bg-crimson-100">
                            {f.name}
                        </Link>
                    ))}
                </div>
            </section>
        </SeoShell>
    );
}
