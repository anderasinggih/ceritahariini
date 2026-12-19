import type { Metadata } from 'next';
import Link from 'next/link';
import { SEO_APP_URL, SEO_GUIDE_PAGES } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
    title: 'Panduan & Contoh Kata-Kata Undangan Online',
    description: 'Kumpulan panduan membuat undangan online, contoh kata-kata pernikahan, aqiqah, khitanan, ulang tahun, hingga etika kirim WhatsApp.',
    alternates: { canonical: `${SEO_APP_URL}/panduan` },
};

export default function PanduanIndexPage() {
    const breadcrumbLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Panduan', item: `${SEO_APP_URL}/panduan` },
        ],
    };

    return (
        <SeoShell breadcrumbs={[{ label: 'Panduan' }]}>
            <JsonLd data={breadcrumbLd} />
            <div className="max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Panduan &amp; Inspirasi Undangan Online
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Tips praktis, contoh kalimat siap pakai, dan checklist sederhana supaya persiapan acaramu lebih tenang.
                </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SEO_GUIDE_PAGES.map((guide) => (
                    <Link
                        key={guide.slug}
                        href={`/panduan/${guide.slug}`}
                        className="flex flex-col justify-between rounded-2xl border border-cream-300/80 bg-white p-5 transition hover:border-crimson-300 hover:shadow-sm"
                    >
                        <div>
                            <div className="flex items-center gap-2 text-[11px] text-cocoa-500">
                                <span className="font-semibold text-crimson-700">{guide.category}</span>
                                <span>•</span>
                                <span>{guide.readMinutes} mnt baca</span>
                            </div>
                            <h2 className="mt-2 text-base font-semibold leading-snug text-cocoa-900">{guide.title}</h2>
                            <p className="mt-2 text-xs leading-relaxed text-cocoa-600">{guide.metaDescription}</p>
                        </div>
                        <span className="mt-4 text-xs font-semibold text-crimson-700">Baca panduan →</span>
                    </Link>
                ))}
            </div>
        </SeoShell>
    );
}
