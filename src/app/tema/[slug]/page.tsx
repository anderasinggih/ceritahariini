import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq, ne } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, themes } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { formatRupiah, mediaUrl } from '@/lib/format';
import { resolveThemeDisplayPrice } from '@/lib/promo-pricing';
import { loadPromosWithThemes } from '@/lib/promo-queries';
import { OG_IMAGE_HEIGHT, OG_IMAGE_VERSION, OG_IMAGE_WIDTH } from '@/lib/og-image';
import { SEO_APP_URL } from '@/lib/seo-content';
import { conceptLabel } from '@/lib/themes';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';
import { ThemeCoverArt } from '@/components/landing/ThemeCoverArt';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const rows = await db.select().from(themes).where(eq(themes.slug, slug)).limit(1);
    const theme = rows[0];
    if (!theme || !theme.isActive) {
        return { title: 'Tema Tidak Ditemukan' };
    }
    const ogUrl = `${SEO_APP_URL}/api/og?v=${OG_IMAGE_VERSION}&slug=${encodeURIComponent(theme.slug)}&demo=1`;
    const title = `Tema Undangan ${theme.name} (${conceptLabel(theme.layoutStyle)})`;
    const description = `Gunakan tema undangan online ${theme.name} mulai ${formatRupiah(theme.basePrice)}. Lengkap dengan RSVP, QR check-in, Kartu Story 9:16, dan pengingat kalender H-1.`;
    return {
        title,
        description,
        alternates: { canonical: `${SEO_APP_URL}/tema/${theme.slug}` },
        openGraph: {
            title,
            description,
            url: `${SEO_APP_URL}/tema/${theme.slug}`,
            images: [{ url: ogUrl, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: theme.name }],
        },
    };
}

export default async function TemaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const [themeRows, user] = await Promise.all([
        db.select().from(themes).where(eq(themes.slug, slug)).limit(1),
        getCurrentUser(),
    ]);
    const theme = themeRows[0];
    if (!theme || !theme.isActive) {
        notFound();
    }

    const [etRows, relatedRows, promosList] = await Promise.all([
        theme.eventTypeId
            ? db.select().from(eventTypes).where(eq(eventTypes.id, theme.eventTypeId)).limit(1)
            : Promise.resolve([]),
        db
            .select()
            .from(themes)
            .where(ne(themes.id, theme.id))
            .orderBy(asc(themes.sortOrder))
            .limit(4),
        loadPromosWithThemes(),
    ]);
    const et = etRows[0];
    const preview = cardPreviewForEventCode(et?.code);
    const pricing = resolveThemeDisplayPrice(theme, promosList);
    const hasStrike = !!pricing.strikePrice && pricing.strikePrice > pricing.effectivePrice;
    const useHref = user
        ? `/invitations/create?theme=${encodeURIComponent(theme.slug)}`
        : `/register?next=${encodeURIComponent(`/invitations/create?theme=${theme.slug}`)}`;

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Tema', item: `${SEO_APP_URL}/tema` },
                { '@type': 'ListItem', position: 3, name: theme.name, item: `${SEO_APP_URL}/tema/${theme.slug}` },
            ],
        },
        {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: `Tema Undangan ${theme.name}`,
            description: `Tema undangan online gaya ${conceptLabel(theme.layoutStyle)} untuk ${et?.name || 'berbagai acara'}.`,
            image: `${SEO_APP_URL}/api/og?v=${OG_IMAGE_VERSION}&slug=${encodeURIComponent(theme.slug)}&demo=1`,
            offers: {
                '@type': 'Offer',
                priceCurrency: 'IDR',
                price: theme.basePrice,
                availability: 'https://schema.org/InStock',
                url: `${SEO_APP_URL}/tema/${theme.slug}`,
            },
        },
    ];

    return (
        <SeoShell breadcrumbs={[{ label: 'Tema', href: '/tema' }, { label: theme.name }]}>
            <JsonLd data={structuredData} />

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5">
                    <div className={`${theme.styleToken} relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border border-cream-300 shadow-lg`}>
                        <ThemeCoverArt
                            theme={{
                                name: theme.name,
                                styleToken: theme.styleToken,
                                layoutStyle: theme.layoutStyle,
                                previewUrl: mediaUrl(theme.previewImagePath),
                                previewTitle: preview.title,
                                previewSubtitle: preview.subtitle,
                                previewBadge: preview.badge,
                            }}
                        />
                    </div>
                </div>

                <div className="space-y-6 lg:col-span-7">
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-crimson-700">
                            {et?.name || 'Acara'} • {conceptLabel(theme.layoutStyle)}
                        </div>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                            Tema Undangan {theme.name}
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                            Desain {conceptLabel(theme.layoutStyle).toLowerCase()} dengan tipografi khas, kalender acara yang otomatis melingkari tanggal, serta tampilan nyaman di layar HP tamu.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-cream-300 bg-crimson-50/40 p-5">
                        <div className="flex flex-wrap items-baseline gap-2">
                            {hasStrike && (
                                <span className="text-sm text-cocoa-400 line-through tabular-nums">
                                    {formatRupiah(pricing.strikePrice!)}
                                </span>
                            )}
                            <span className="text-2xl font-semibold text-crimson-700 tabular-nums">
                                {formatRupiah(pricing.effectivePrice)}
                            </span>
                            <span className="text-xs text-cocoa-500">harga dasar (tanpa foto)</span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-cocoa-600">
                            <span>Tambah Foto: <strong className="text-cocoa-900">+{formatRupiah(theme.photoPrice)}</strong></span>
                            <span>Tambah Video: <strong className="text-cocoa-900">+{formatRupiah(theme.videoPrice)}</strong></span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link href={useHref} className="ui-btn ui-btn-primary ui-btn-md px-6">
                            Pakai Tema Ini
                        </Link>
                        <a href={`/demo/${theme.slug}`} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary ui-btn-md px-6">
                            Lihat Demo Live
                        </a>
                    </div>

                    <div className="space-y-3 border-t border-cream-200 pt-5">
                        <h2 className="text-base font-semibold text-cocoa-900">Sudah termasuk di tema ini</h2>
                        <ul className="grid gap-2 text-sm text-cocoa-700 sm:grid-cols-2">
                            {[
                                'Nama tamu otomatis di sampul',
                                'Preview link WhatsApp dinamis',
                                'RSVP kehadiran & buku ucapan',
                                'Tiket masuk QR check-in',
                                'Kartu Story IG/WA 9:16',
                                'Kalender bulanan & pengingat H-1 (.ics)',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                    <span className="mt-0.5 text-crimson-700">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {relatedRows.length > 0 && (
                <section className="mt-14 border-t border-cream-200 pt-10">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-xl font-semibold text-cocoa-900">Tema lain yang mungkin cocok</h2>
                        <Link href="/tema" className="text-xs font-semibold text-crimson-700 hover:underline">
                            Lihat semua →
                        </Link>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {relatedRows.filter((r) => r.isActive).map((r) => (
                            <Link
                                key={r.id}
                                href={`/tema/${r.slug}`}
                                className="rounded-2xl border border-cream-300/80 bg-white p-3 transition hover:border-crimson-300"
                            >
                                <div className="truncate text-sm font-semibold text-cocoa-900">{r.name}</div>
                                <div className="mt-0.5 text-xs text-crimson-700 tabular-nums">{formatRupiah(r.basePrice)}</div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </SeoShell>
    );
}
