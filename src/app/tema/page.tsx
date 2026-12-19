import type { Metadata } from 'next';
import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, themes } from '@/db/schema';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { formatRupiah, mediaUrl } from '@/lib/format';
import { resolveThemeDisplayPrice } from '@/lib/promo-pricing';
import { loadPromosWithThemes } from '@/lib/promo-queries';
import { SEO_APP_URL } from '@/lib/seo-content';
import { conceptLabel } from '@/lib/themes';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';
import { ThemeCoverArt } from '@/components/landing/ThemeCoverArt';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Katalog Tema Undangan Online Lengkap',
    description: 'Jelajahi semua tema undangan online untuk pernikahan, ulang tahun, aqiqah, khitanan, dan acara umum dengan tipografi dan gaya berbeda.',
    alternates: { canonical: `${SEO_APP_URL}/tema` },
};

export default async function TemaIndexPage() {
    const [etRows, themeRows, promosList] = await Promise.all([
        db.select().from(eventTypes).where(eq(eventTypes.isActive, true)).orderBy(asc(eventTypes.sortOrder)),
        db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.sortOrder)),
        loadPromosWithThemes(),
    ]);
    const etById = new Map(etRows.map((e) => [e.id, e]));

    const breadcrumbLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Tema', item: `${SEO_APP_URL}/tema` },
        ],
    };

    return (
        <SeoShell breadcrumbs={[{ label: 'Tema' }]}>
            <JsonLd data={breadcrumbLd} />
            <div className="max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Katalog Tema Undangan Online
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Setiap tema punya tata letak, tipografi, animasi, dan gaya kalender sendiri. Klik detail untuk melihat fitur lengkap atau buka demo langsung.
                </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
                {themeRows.map((t) => {
                    const et = t.eventTypeId ? etById.get(t.eventTypeId) : undefined;
                    const preview = cardPreviewForEventCode(et?.code);
                    const pricing = resolveThemeDisplayPrice(t, promosList);
                    const hasStrike = !!pricing.strikePrice && pricing.strikePrice > pricing.effectivePrice;
                    return (
                        <article
                            key={t.id}
                            className={`${t.styleToken} ui-hover-lift flex flex-col overflow-hidden rounded-2xl border border-cream-300/80 bg-white`}
                        >
                            <Link href={`/tema/${t.slug}`} className="relative aspect-[4/5] w-full overflow-hidden">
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
                            </Link>
                            <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                                <div>
                                    <Link href={`/tema/${t.slug}`} className="block truncate text-sm font-semibold text-cocoa-900 hover:text-crimson-700">
                                        {t.name}
                                    </Link>
                                    <div className="mt-0.5 truncate text-[11px] text-cocoa-500">
                                        {et?.name || 'Acara'} • {conceptLabel(t.layoutStyle)}
                                    </div>
                                    <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                                        {hasStrike && (
                                            <span className="text-[11px] text-cocoa-400 line-through tabular-nums">
                                                {formatRupiah(pricing.strikePrice!)}
                                            </span>
                                        )}
                                        <span className="text-sm font-semibold text-crimson-700 tabular-nums">
                                            {formatRupiah(pricing.effectivePrice)}
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    <Link href={`/tema/${t.slug}`} className="ui-btn ui-btn-secondary ui-btn-sm w-full px-2">
                                        Detail
                                    </Link>
                                    <a href={`/demo/${t.slug}`} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-sm w-full px-2">
                                        Demo
                                    </a>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </SeoShell>
    );
}
