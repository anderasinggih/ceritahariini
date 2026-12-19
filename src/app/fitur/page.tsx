import type { Metadata } from 'next';
import Link from 'next/link';
import { SEO_APP_URL, SEO_FEATURE_PAGES } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
    title: 'Fitur Lengkap Undangan Online',
    description: 'Kenali semua fitur Cerita Hari Ini: Kartu Story IG/WA 9:16, QR check-in tamu, preview link WhatsApp, kalender .ics H-1, RSVP, musik, dan QRIS.',
    alternates: { canonical: `${SEO_APP_URL}/fitur` },
};

export default function FiturIndexPage() {
    const breadcrumbLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Fitur', item: `${SEO_APP_URL}/fitur` },
        ],
    };

    return (
        <SeoShell breadcrumbs={[{ label: 'Fitur' }]}>
            <JsonLd data={breadcrumbLd} />
            <div className="max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Fitur yang Membantu Acara Berjalan Rapi
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Dirancang agar nyaman dipakai pemilik acara maupun tamu dari segala usia langsung dari browser HP.
                </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SEO_FEATURE_PAGES.map((feat) => (
                    <Link
                        key={feat.slug}
                        href={`/fitur/${feat.slug}`}
                        className="flex flex-col justify-between rounded-2xl border border-cream-300/80 bg-white p-5 transition hover:border-crimson-300 hover:shadow-sm"
                    >
                        <div>
                            <h2 className="text-sm font-semibold text-cocoa-900">{feat.name}</h2>
                            <p className="mt-2 text-xs leading-relaxed text-cocoa-600">{feat.metaDescription}</p>
                        </div>
                        <span className="mt-4 text-xs font-semibold text-crimson-700">Pelajari →</span>
                    </Link>
                ))}
            </div>
        </SeoShell>
    );
}
