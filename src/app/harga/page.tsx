import type { Metadata } from 'next';
import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, promos, themes } from '@/db/schema';
import { formatRupiah } from '@/lib/format';
import { SEO_APP_URL } from '@/lib/seo-content';
import { conceptLabel } from '@/lib/themes';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Harga Undangan Online Per Tema & Add-on',
    description: 'Daftar harga undangan online transparan per tema, lengkap dengan pilihan tanpa foto, tambah foto, dan tambah video. Coba susun gratis dulu.',
    alternates: { canonical: `${SEO_APP_URL}/harga` },
};

export default async function HargaPage() {
    const [etRows, themeRows, promoRows] = await Promise.all([
        db.select().from(eventTypes).where(eq(eventTypes.isActive, true)).orderBy(asc(eventTypes.sortOrder)),
        db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.basePrice), asc(themes.sortOrder)),
        db.select().from(promos).where(eq(promos.isActive, true)).orderBy(desc(promos.discountValue)),
    ]);
    const etById = new Map(etRows.map((e) => [e.id, e]));
    const now = Date.now();
    const activePromos = promoRows.filter((p) => {
        if (p.startsAt && p.startsAt.getTime() > now) return false;
        if (p.endsAt && p.endsAt.getTime() < now) return false;
        if (p.usageLimit !== null && p.usedCount >= p.usageLimit) return false;
        return true;
    });

    const breadcrumbLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Harga', item: `${SEO_APP_URL}/harga` },
        ],
    };

    return (
        <SeoShell breadcrumbs={[{ label: 'Harga' }]}>
            <JsonLd data={breadcrumbLd} />
            <div className="max-w-2xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Harga Transparan Per Tema
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Tidak ada biaya tersembunyi. Semua fitur utama aktif di setiap tema — kamu cukup memilih apakah ingin menambahkan foto atau video saat checkout.
                </p>
            </div>

            {activePromos.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                    {activePromos.map((p) => (
                        <div key={p.id} className="rounded-2xl border border-crimson-200 bg-crimson-50 px-4 py-2.5 text-xs text-crimson-900">
                            Kode promo <strong className="tracking-wide">{p.code}</strong>:{' '}
                            {p.discountType === 'percent'
                                ? `hemat ${p.discountValue}%`
                                : `potongan ${formatRupiah(p.discountValue)}`}
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-8 overflow-x-auto rounded-2xl border border-cream-300/80 bg-white">
                <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="border-b border-cream-200 bg-crimson-50/40 text-xs font-semibold text-cocoa-600">
                        <tr>
                            <th className="px-4 py-3">Tema</th>
                            <th className="px-4 py-3">Acara</th>
                            <th className="px-4 py-3">Harga Dasar</th>
                            <th className="px-4 py-3">+Foto</th>
                            <th className="px-4 py-3">+Video</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-200">
                        {themeRows.map((t) => {
                            const et = t.eventTypeId ? etById.get(t.eventTypeId) : undefined;
                            return (
                                <tr key={t.id} className="hover:bg-crimson-50/25">
                                    <td className="px-4 py-3">
                                        <Link href={`/tema/${t.slug}`} className="font-semibold text-cocoa-900 hover:text-crimson-700">
                                            {t.name}
                                        </Link>
                                        <div className="text-[11px] text-cocoa-500">{conceptLabel(t.layoutStyle)}</div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-cocoa-600">{et?.name || 'Umum'}</td>
                                    <td className="px-4 py-3 font-semibold text-crimson-700 tabular-nums">{formatRupiah(t.basePrice)}</td>
                                    <td className="px-4 py-3 text-xs text-cocoa-700 tabular-nums">+{formatRupiah(t.photoPrice)}</td>
                                    <td className="px-4 py-3 text-xs text-cocoa-700 tabular-nums">+{formatRupiah(t.videoPrice)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/tema/${t.slug}`} className="text-xs font-semibold text-crimson-700 hover:underline">
                                            Lihat →
                                        </Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </SeoShell>
    );
}
