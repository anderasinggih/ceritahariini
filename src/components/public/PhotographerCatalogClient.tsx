'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Camera, MapPin } from 'lucide-react';
import { toWhatsappIntl } from '@/lib/format';

export interface PublicPhotographerItem {
    id: number;
    name: string;
    slug: string;
    area: string;
    specialty: string | null;
    priceStartLabel: string | null;
    whatsapp: string | null;
    instagramHandle: string | null;
    embedCount: number;
    coverUrl: string | null;
}

export function PhotographerCatalogClient({
    items,
}: {
    items: PublicPhotographerItem[];
}) {
    const [activeArea, setActiveArea] = useState('all');
    const [query, setQuery] = useState('');

    const areas = useMemo(
        () => Array.from(new Set(items.map((i) => i.area))).sort((a, b) => a.localeCompare(b, 'id')),
        [items],
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items.filter((item) => {
            if (activeArea !== 'all' && item.area !== activeArea) {
                return false;
            }
            if (!q) return true;
            return (
                item.name.toLowerCase().includes(q) ||
                item.area.toLowerCase().includes(q) ||
                (item.specialty || '').toLowerCase().includes(q)
            );
        });
    }, [items, activeArea, query]);

    if (items.length === 0) {
        return (
            <div className="rounded-2xl border border-cream-300/80 bg-crimson-50/35 p-8 text-center">
                <p className="text-sm text-cocoa-600">
                    Daftar rekomendasi fotografer sedang diperbarui.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                    <button
                        type="button"
                        onClick={() => setActiveArea('all')}
                        className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition ${
                            activeArea === 'all'
                                ? 'bg-crimson-700 text-white'
                                : 'bg-crimson-50 text-cocoa-700 hover:bg-crimson-100'
                        }`}
                    >
                        Semua Area ({items.length})
                    </button>
                    {areas.map((area) => (
                        <button
                            key={area}
                            type="button"
                            onClick={() => setActiveArea(area)}
                            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition ${
                                activeArea === area
                                    ? 'bg-crimson-700 text-white'
                                    : 'bg-crimson-50 text-cocoa-700 hover:bg-crimson-100'
                            }`}
                        >
                            {area}
                        </button>
                    ))}
                </div>
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari nama atau spesialis"
                    className="ui-input w-full py-2 text-xs sm:w-56"
                />
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-2xl border border-cream-300/80 bg-white p-8 text-center text-sm text-cocoa-500">
                    Tidak ada fotografer untuk filter tersebut.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((item) => {
                        const waUrl = item.whatsapp
                            ? `https://wa.me/${toWhatsappIntl(item.whatsapp)}?text=${encodeURIComponent(`Halo ${item.name}, saya menemukan rekomendasi Anda di Cerita Hari Ini. Boleh tanya paket foto?`)}`
                            : null;
                        return (
                            <article
                                key={item.id}
                                className="flex flex-col overflow-hidden rounded-2xl border border-cream-300/80 bg-white transition hover:border-crimson-300 hover:shadow-sm"
                            >
                                <Link href={`/fotografer/${item.slug}`} className="relative aspect-[4/3] w-full overflow-hidden bg-crimson-50/60">
                                    {item.coverUrl ? (
                                        <img src={item.coverUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-crimson-700/60">
                                            <Camera className="h-8 w-8" aria-hidden="true" />
                                        </div>
                                    )}
                                </Link>

                                <div className="flex flex-1 flex-col justify-between p-4">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-crimson-700">
                                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                            <span className="truncate">{item.area}</span>
                                        </div>
                                        <Link href={`/fotografer/${item.slug}`} className="block truncate text-base font-semibold text-cocoa-900 hover:text-crimson-700">
                                            {item.name}
                                        </Link>
                                        {item.specialty && (
                                            <div className="truncate text-xs text-cocoa-500">{item.specialty}</div>
                                        )}
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-cocoa-600">
                                            {item.priceStartLabel && <span className="font-semibold text-cocoa-900">{item.priceStartLabel}</span>}
                                            {item.embedCount > 0 && <span>{item.embedCount} portofolio IG</span>}
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-2">
                                        <Link href={`/fotografer/${item.slug}`} className="ui-btn ui-btn-secondary ui-btn-sm w-full">
                                            Portofolio
                                        </Link>
                                        {waUrl ? (
                                            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-sm w-full">
                                                WhatsApp
                                            </a>
                                        ) : (
                                            <Link href={`/fotografer/${item.slug}`} className="ui-btn ui-btn-primary ui-btn-sm w-full">
                                                Detail
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
