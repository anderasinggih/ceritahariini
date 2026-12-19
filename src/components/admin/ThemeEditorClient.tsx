'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Layers, Palette, RefreshCw, Save, SlidersHorizontal } from 'lucide-react';
import {
    ANIMATION_VARIANTS,
    CARD_ELEVATIONS,
    COVER_LAYOUTS,
    LAYOUT_STYLES,
    MAP_STYLE_VARIANTS,
    NAVIGATION_MODES,
    OPENING_VARIANTS,
    OVERLAY_VARIANTS,
    RIBBON_VARIANTS,
    SLIDE_BG_MODES,
    THEME_STYLE_TOKENS,
} from '@/lib/themes';
import { ImageCropperInput } from '@/components/ui/ImageCropperModal';

const DEFAULT_SECTION_ORDER = [
    'cover',
    'quote',
    'hosts',
    'events',
    'story',
    'gallery',
    'gifts',
    'rsvp',
    'wishes',
    'closing',
];

const SECTION_LABELS: Record<string, string> = {
    cover: 'Sampul Pembuka',
    quote: 'Kutipan / Pembuka',
    hosts: 'Profil Mempelai / Pemilik Acara',
    events: 'Jadwal & Lokasi Peta',
    story: 'Cerita / Perjalanan',
    gallery: 'Galeri Foto',
    gifts: 'Hadiah & Rekening',
    rsvp: 'Konfirmasi Kehadiran (RSVP)',
    wishes: 'Ucapan & Doa',
    closing: 'Penutup',
};

export interface ThemeEditorItem {
    id: number;
    code: string;
    name: string;
    slug: string;
    eventTypeId: number | null;
    previewUrl: string | null;
    styleToken: string;
    layoutStyle: string;
    openingVariant: string;
    overlayVariant: string;
    sectionOrderJson: string[] | null;
    slideBgMode: string;
    ribbonVariant: string;
    coverLayout: string;
    cardElevation: string;
    animationVariant: string;
    mapStyleVariant: string;
    navigationMode: string;
    basePrice: number;
    photoPrice: number;
    videoPrice: number;
    isActive: boolean;
    sortOrder: number;
}

export function ThemeEditorClient({
    theme,
    eventTypes,
}: {
    theme: ThemeEditorItem;
    eventTypes: Array<{ id: number; name: string }>;
}) {
    const router = useRouter();
    const [tab, setTab] = useState<'general' | 'visual' | 'layers'>('visual');
    const [form, setForm] = useState({
        code: theme.code,
        name: theme.name,
        slug: theme.slug,
        event_type_id: theme.eventTypeId ? String(theme.eventTypeId) : '',
        style_token: theme.styleToken,
        layout_style: theme.layoutStyle,
        opening_variant: theme.openingVariant,
        overlay_variant: theme.overlayVariant,
        slide_bg_mode: theme.slideBgMode,
        ribbon_variant: theme.ribbonVariant,
        cover_layout: theme.coverLayout,
        card_elevation: theme.cardElevation,
        animation_variant: theme.animationVariant,
        map_style_variant: theme.mapStyleVariant,
        navigation_mode: theme.navigationMode || 'scroll',
        base_price: String(theme.basePrice),
        photo_price: String(theme.photoPrice),
        video_price: String(theme.videoPrice),
        is_active: theme.isActive,
        sort_order: String(theme.sortOrder),
    });
    const [sectionOrder, setSectionOrder] = useState<string[]>(
        theme.sectionOrderJson && theme.sectionOrderJson.length > 0
            ? theme.sectionOrderJson
            : DEFAULT_SECTION_ORDER,
    );
    const [previewFile, setPreviewFile] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);
    const [savedMsg, setSavedMsg] = useState('');
    const [err, setErr] = useState('');
    const [previewKey, setPreviewKey] = useState(1);

    const moveSection = (index: number, delta: -1 | 1) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= sectionOrder.length) return;
        const copy = [...sectionOrder];
        const [moved] = copy.splice(index, 1);
        copy.splice(nextIdx, 0, moved);
        setSectionOrder(copy);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setErr('');
        setSavedMsg('');
        try {
            const fd = new FormData();
            fd.append('id', String(theme.id));
            Object.entries(form).forEach(([k, v]) => {
                if (k === 'is_active') {
                    fd.append('is_active', v ? '1' : '0');
                } else {
                    fd.append(k, String(v));
                }
            });
            fd.append('section_order_json', JSON.stringify(sectionOrder));
            if (previewFile) {
                fd.append('preview_image', previewFile);
            }

            const res = await fetch('/api/admin/themes', { method: 'PUT', body: fd });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal menyimpan perubahan tema.');
                return;
            }
            setSavedMsg('Perubahan tema disimpan. Preview diperbarui.');
            setPreviewFile(null);
            setPreviewKey((k) => k + 1);
            router.refresh();
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href="/admin/themes" className="inline-flex items-center gap-1.5 text-xs font-medium text-cocoa-600 hover:text-crimson-700 dark:text-zinc-400">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Daftar Tema
                </Link>
                <div className="flex items-center gap-2">
                    <a
                        href={`/demo/${form.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-btn ui-btn-secondary ui-btn-sm inline-flex items-center gap-1.5"
                    >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Buka Demo Penuh
                    </a>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                <form onSubmit={handleSave} className="ui-card flex flex-col gap-5 p-5 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200 pb-3 dark:border-zinc-800">
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                { key: 'visual' as const, label: 'Visual & Layer', icon: Palette },
                                { key: 'layers' as const, label: 'Urutan Section', icon: Layers },
                                { key: 'general' as const, label: 'Umum & Harga', icon: SlidersHorizontal },
                            ].map((item) => {
                                const Icon = item.icon;
                                const active = tab === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => setTab(item.key)}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                            active
                                                ? 'bg-crimson-700 text-white'
                                                : 'bg-cream-100 text-cocoa-700 hover:bg-cream-200 dark:bg-zinc-800 dark:text-zinc-300'
                                        }`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {err && <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{err}</div>}
                    {savedMsg && <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">{savedMsg}</div>}

                    {tab === 'visual' && (
                        <div className="grid gap-3.5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Mode Navigasi Undangan</label>
                                <select value={form.navigation_mode} onChange={(e) => setForm({ ...form, navigation_mode: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(NAVIGATION_MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Palet Warna & Font Tema</label>
                                <select value={form.style_token} onChange={(e) => setForm({ ...form, style_token: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(THEME_STYLE_TOKENS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Konsep Layout</label>
                                <select value={form.layout_style} onChange={(e) => setForm({ ...form, layout_style: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(LAYOUT_STYLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Animasi Pembuka</label>
                                <select value={form.opening_variant} onChange={(e) => setForm({ ...form, opening_variant: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(OPENING_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Layer Overlay Dekorasi</label>
                                <select value={form.overlay_variant} onChange={(e) => setForm({ ...form, overlay_variant: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(OVERLAY_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Layer Pita / Ornamen</label>
                                <select value={form.ribbon_variant} onChange={(e) => setForm({ ...form, ribbon_variant: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(RIBBON_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Latar Foto Section</label>
                                <select value={form.slide_bg_mode} onChange={(e) => setForm({ ...form, slide_bg_mode: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(SLIDE_BG_MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Bingkai Sampul</label>
                                <select value={form.cover_layout} onChange={(e) => setForm({ ...form, cover_layout: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(COVER_LAYOUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Elevasi / Shadow Kartu</label>
                                <select value={form.card_elevation} onChange={(e) => setForm({ ...form, card_elevation: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(CARD_ELEVATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Animasi Reveal</label>
                                <select value={form.animation_variant} onChange={(e) => setForm({ ...form, animation_variant: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(ANIMATION_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Gaya Peta</label>
                                <select value={form.map_style_variant} onChange={(e) => setForm({ ...form, map_style_variant: e.target.value })} className="ui-input ui-select">
                                    {Object.entries(MAP_STYLE_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                        </div>
                    )}

                    {tab === 'layers' && (
                        <div className="space-y-2">
                            <p className="text-xs text-cocoa-500 dark:text-zinc-400">
                                Atur urutan halaman / layer section yang tampil pada mode Scroll maupun Buku 3D.
                            </p>
                            {sectionOrder.map((key, idx) => (
                                <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-crimson-700/10 text-[11px] font-bold text-crimson-700 tabular-nums dark:text-crimson-300">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <div className="font-semibold">{SECTION_LABELS[key] ?? key}</div>
                                            <div className="text-[10px] text-cocoa-500">{key}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={idx === 0}
                                            onClick={() => moveSection(idx, -1)}
                                            aria-label="Geser ke atas"
                                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-cream-300 bg-white hover:bg-cream-100 disabled:opacity-35 dark:border-zinc-700 dark:bg-zinc-800"
                                        >
                                            <ArrowUp className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={idx === sectionOrder.length - 1}
                                            onClick={() => moveSection(idx, 1)}
                                            aria-label="Geser ke bawah"
                                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-cream-300 bg-white hover:bg-cream-100 disabled:opacity-35 dark:border-zinc-700 dark:bg-zinc-800"
                                        >
                                            <ArrowDown className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {tab === 'general' && (
                        <div className="space-y-3.5">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Nama Tema</label>
                                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="ui-input" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Slug URL</label>
                                    <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required className="ui-input" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Jenis Acara</label>
                                    <select value={form.event_type_id} onChange={(e) => setForm({ ...form, event_type_id: e.target.value })} className="ui-input ui-select">
                                        {eventTypes.map((et) => <option key={et.id} value={et.id}>{et.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Urutan Tampil</label>
                                    <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="ui-input" />
                                </div>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Harga Normal</label>
                                    <input type="number" min={0} required value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} className="ui-input" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Add-on Foto</label>
                                    <input type="number" min={0} value={form.photo_price} onChange={(e) => setForm({ ...form, photo_price: e.target.value })} className="ui-input" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-cocoa-600 dark:text-zinc-400">Add-on Video</label>
                                    <input type="number" min={0} value={form.video_price} onChange={(e) => setForm({ ...form, video_price: e.target.value })} className="ui-input" />
                                </div>
                            </div>
                            <p className="text-[11px] text-cocoa-500">
                                Diskon &amp; coret harga dikelola terpusat di menu <Link href="/admin/promos" className="font-semibold text-crimson-700 underline">Promo</Link>.
                            </p>
                            <label className="flex items-center gap-2 text-xs font-medium">
                                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                                <span>Tema aktif dan tampil di katalog</span>
                            </label>
                            <ImageCropperInput label="Ganti Foto Pratinjau" defaultAspect="4:5" onCropped={(f) => setPreviewFile(f)} buttonLabel="Crop Foto Baru" />
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2 border-t border-cream-200 pt-4 dark:border-zinc-800">
                        <button type="submit" disabled={saving} className="ui-btn ui-btn-primary ui-btn-sm inline-flex items-center gap-1.5 disabled:opacity-60">
                            <Save className="h-3.5 w-3.5" />
                            {saving ? 'Menyimpan...' : 'Simpan & Perbarui Preview'}
                        </button>
                    </div>
                </form>

                <div className="lg:col-span-5">
                    <div className="ui-card sticky top-20 space-y-3 p-4">
                        <div className="flex items-center justify-between">
                            <div className="text-xs font-semibold">Live Preview HP ({form.navigation_mode === 'book' ? 'Buku 3D' : 'Scroll'})</div>
                            <button
                                type="button"
                                onClick={() => setPreviewKey((k) => k + 1)}
                                className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-1 text-[11px] font-medium text-cocoa-700 hover:bg-cream-200 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                                <RefreshCw className="h-3 w-3" />
                                Muat Ulang
                            </button>
                        </div>
                        <div className="mx-auto aspect-[9/19] w-full max-w-[300px] overflow-hidden rounded-[2rem] border-[6px] border-zinc-900 bg-white shadow-2xl">
                            <iframe
                                key={previewKey}
                                src={`/demo/${form.slug}?preview=${previewKey}`}
                                title={`Preview ${form.name}`}
                                className="h-full w-full border-0"
                            />
                        </div>
                        <p className="text-center text-[11px] text-cocoa-500">
                            Klik <strong>Simpan &amp; Perbarui Preview</strong> setelah mengubah layer atau mode Buku 3D.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
