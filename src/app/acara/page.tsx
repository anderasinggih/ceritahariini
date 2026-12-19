import type { Metadata } from 'next';
import Link from 'next/link';
import { SEO_APP_URL, SEO_EVENT_PAGES } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
    title: 'Jenis Acara Undangan Online',
    description: 'Pilih undangan online untuk pernikahan, lamaran, ulang tahun, aqiqah, khitanan, wisuda, halal bihalal, syukuran, dan acara umum.',
    alternates: { canonical: `${SEO_APP_URL}/acara` },
};

export default function AcaraIndexPage() {
    const breadcrumbLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Acara', item: `${SEO_APP_URL}/acara` },
        ],
    };

    return (
        <SeoShell breadcrumbs={[{ label: 'Acara' }]}>
            <JsonLd data={breadcrumbLd} />
            <div className="max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Undangan Online untuk Setiap Acara
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Format, susunan halaman, dan pilihan tema disesuaikan dengan jenis acaramu agar terasa pas saat dikirim ke tamu.
                </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SEO_EVENT_PAGES.map((ev) => (
                    <Link
                        key={ev.slug}
                        href={`/acara/${ev.slug}`}
                        className="flex flex-col justify-between rounded-2xl border border-cream-300/80 bg-white p-5 transition hover:border-crimson-300 hover:shadow-sm"
                    >
                        <div>
                            <h2 className="text-base font-semibold text-cocoa-900">{ev.name}</h2>
                            <p className="mt-2 text-xs leading-relaxed text-cocoa-600">{ev.metaDescription}</p>
                        </div>
                        <span className="mt-4 text-xs font-semibold text-crimson-700">Lihat detail →</span>
                    </Link>
                ))}
            </div>
        </SeoShell>
    );
}
