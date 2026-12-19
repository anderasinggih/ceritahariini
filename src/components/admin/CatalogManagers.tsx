'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { formatRupiah, toWhatsappIntl } from '@/lib/format';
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

export function PromosManager({
    items,
    themes,
}: {
    items: Array<{
        id: number;
        code: string;
        name: string;
        discountType: string;
        discountValue: number;
        applyMode: 'coupon' | 'auto_discount';
        appliesToAll: boolean;
        themeIds: number[];
        usedCount: number;
        usageLimit: number | null;
        isActive: boolean;
    }>;
    themes: Array<{ id: number; name: string; basePrice: number }>;
}) {
    const router = useRouter();
    const [form, setForm] = useState({
        code: '',
        name: '',
        applyMode: 'auto_discount' as 'coupon' | 'auto_discount',
        discountType: 'percent',
        discountValue: 15,
        appliesToAll: true,
        themeIds: [] as number[],
        usageLimit: '100',
    });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editDraft, setEditDraft] = useState({
        code: '',
        name: '',
        applyMode: 'auto_discount' as 'coupon' | 'auto_discount',
        discountType: 'percent',
        discountValue: 0,
        appliesToAll: true,
        themeIds: [] as number[],
        usageLimit: '',
        isActive: true,
    });
    const [savingId, setSavingId] = useState<number | null>(null);
    const [err, setErr] = useState('');

    const toggleFormTheme = (themeId: number) => {
        setForm((prev) => ({
            ...prev,
            themeIds: prev.themeIds.includes(themeId)
                ? prev.themeIds.filter((id) => id !== themeId)
                : [...prev.themeIds, themeId],
        }));
    };

    const toggleDraftTheme = (themeId: number) => {
        setEditDraft((prev) => ({
            ...prev,
            themeIds: prev.themeIds.includes(themeId)
                ? prev.themeIds.filter((id) => id !== themeId)
                : [...prev.themeIds, themeId],
        }));
    };

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr('');
        const res = await fetch('/api/admin/promos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) {
            setErr(data.error || 'Gagal menambah promo.');
            return;
        }
        setForm({
            code: '',
            name: '',
            applyMode: 'auto_discount',
            discountType: 'percent',
            discountValue: 15,
            appliesToAll: true,
            themeIds: [],
            usageLimit: '100',
        });
        router.refresh();
    };

    const startEdit = (p: (typeof items)[number]) => {
        setEditingId(editingId === p.id ? null : p.id);
        setEditDraft({
            code: p.code,
            name: p.name,
            applyMode: p.applyMode,
            discountType: p.discountType,
            discountValue: p.discountValue,
            appliesToAll: p.appliesToAll,
            themeIds: p.themeIds,
            usageLimit: p.usageLimit ? String(p.usageLimit) : '',
            isActive: p.isActive,
        });
        setErr('');
    };

    const saveEdit = async (id: number) => {
        setSavingId(id);
        setErr('');
        try {
            const res = await fetch('/api/admin/promos', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, ...editDraft }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal memperbarui promo.');
                return;
            }
            setEditingId(null);
            router.refresh();
        } finally {
            setSavingId(null);
        }
    };

    const remove = async (id: number) => {
        await fetch(`/api/admin/promos?id=${id}`, { method: 'DELETE' });
        router.refresh();
    };

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={create} className="ui-card space-y-3 p-5 lg:col-span-5">
                <h2 className="text-sm font-semibold">Buat Promo Baru</h2>
                {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}
                <select value={form.applyMode} onChange={(e) => setForm({ ...form, applyMode: e.target.value as 'coupon' | 'auto_discount' })} className="ui-input ui-select">
                    <option value="auto_discount">Diskon Otomatis (Coret Harga di Katalog)</option>
                    <option value="coupon">Kode Kupon (Input di Checkout)</option>
                </select>
                <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required placeholder="Kode (mis. FLASH20)" className="ui-input uppercase" />
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Nama promo" className="ui-input" />
                <div className="grid grid-cols-2 gap-2.5">
                    <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="ui-input ui-select">
                        <option value="percent">Persen (%)</option>
                        <option value="fixed">Potongan (Rp)</option>
                    </select>
                    <input type="number" min={1} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} required className="ui-input" />
                </div>
                <input type="number" min={1} value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="Batas pemakaian (kosong=∞)" className="ui-input" />

                <div className="space-y-2 rounded-xl border border-cream-300 bg-cream-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                    <label className="flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={form.appliesToAll} onChange={(e) => setForm({ ...form, appliesToAll: e.target.checked })} />
                        <span>Berlaku untuk semua tema</span>
                    </label>
                    {!form.appliesToAll && (
                        <div className="max-h-48 space-y-1.5 overflow-y-auto pt-1">
                            {themes.map((t) => (
                                <label key={t.id} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs dark:bg-zinc-800">
                                    <span className="flex items-center gap-2">
                                        <input type="checkbox" checked={form.themeIds.includes(t.id)} onChange={() => toggleFormTheme(t.id)} />
                                        <span className="font-medium">{t.name}</span>
                                    </span>
                                    <span className="text-[11px] tabular-nums text-cocoa-500">{formatRupiah(t.basePrice)}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                <button type="submit" className="ui-btn ui-btn-primary ui-btn-sm w-full">Simpan Promo</button>
            </form>

            <div className="ui-card divide-y divide-cream-300 lg:col-span-7 dark:divide-zinc-800">
                {items.map((p) => (
                    <div key={p.id} className="space-y-3 p-5 text-sm">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="flex flex-wrap items-center gap-2 font-semibold">
                                    <span>{p.code} | {p.name}</span>
                                    <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-medium text-crimson-700 dark:bg-crimson-950/50 dark:text-crimson-300">
                                        {p.applyMode === 'auto_discount' ? 'Coret Harga' : 'Kupon'}
                                    </span>
                                    <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-medium text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300">
                                        {p.isActive ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                                <div className="mt-1 text-xs text-cocoa-500 dark:text-zinc-400">
                                    Diskon {p.discountType === 'percent' ? `${p.discountValue}%` : formatRupiah(p.discountValue)} • {p.appliesToAll ? 'Semua Tema' : `${p.themeIds.length} tema dipilih`} • Dipakai {p.usedCount}/{p.usageLimit ?? '∞'}
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                                <button type="button" onClick={() => startEdit(p)} className="text-xs font-medium text-crimson-700 underline dark:text-crimson-400">
                                    {editingId === p.id ? 'Tutup' : 'Ubah'}
                                </button>
                                <button type="button" onClick={() => remove(p.id)} className="text-xs text-red-600 underline">Hapus</button>
                            </div>
                        </div>

                        {editingId === p.id && (
                            <div className="grid gap-2.5 rounded-xl border border-cream-300 bg-cream-100 p-3.5 text-xs sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900/60">
                                <select value={editDraft.applyMode} onChange={(e) => setEditDraft({ ...editDraft, applyMode: e.target.value as 'coupon' | 'auto_discount' })} className="ui-input ui-select sm:col-span-2">
                                    <option value="auto_discount">Diskon Otomatis (Coret Harga di Katalog)</option>
                                    <option value="coupon">Kode Kupon (Input di Checkout)</option>
                                </select>
                                <input value={editDraft.code} onChange={(e) => setEditDraft({ ...editDraft, code: e.target.value.toUpperCase() })} placeholder="Kode promo" className="ui-input uppercase" />
                                <input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} placeholder="Nama promo" className="ui-input" />
                                <div className="grid grid-cols-2 gap-2">
                                    <select value={editDraft.discountType} onChange={(e) => setEditDraft({ ...editDraft, discountType: e.target.value })} className="ui-input ui-select">
                                        <option value="percent">Persen (%)</option>
                                        <option value="fixed">Potongan (Rp)</option>
                                    </select>
                                    <input type="number" value={editDraft.discountValue} onChange={(e) => setEditDraft({ ...editDraft, discountValue: Number(e.target.value) })} className="ui-input" />
                                </div>
                                <input type="number" min={1} value={editDraft.usageLimit} onChange={(e) => setEditDraft({ ...editDraft, usageLimit: e.target.value })} placeholder="Batas pakai (kosong=∞)" className="ui-input" />
                                <label className="flex items-center gap-2 sm:col-span-2">
                                    <input type="checkbox" checked={editDraft.appliesToAll} onChange={(e) => setEditDraft({ ...editDraft, appliesToAll: e.target.checked })} />
                                    <span>Berlaku untuk semua tema</span>
                                </label>
                                {!editDraft.appliesToAll && (
                                    <div className="max-h-40 space-y-1.5 overflow-y-auto sm:col-span-2">
                                        {themes.map((t) => (
                                            <label key={t.id} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 dark:bg-zinc-800">
                                                <span className="flex items-center gap-2">
                                                    <input type="checkbox" checked={editDraft.themeIds.includes(t.id)} onChange={() => toggleDraftTheme(t.id)} />
                                                    <span className="font-medium">{t.name}</span>
                                                </span>
                                                <span className="text-[11px] tabular-nums text-cocoa-500">{formatRupiah(t.basePrice)}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                                <label className="flex items-center gap-2 sm:col-span-2">
                                    <input type="checkbox" checked={editDraft.isActive} onChange={(e) => setEditDraft({ ...editDraft, isActive: e.target.checked })} />
                                    <span>Promo aktif</span>
                                </label>
                                <div className="sm:col-span-2">
                                    <button type="button" disabled={savingId === p.id} onClick={() => void saveEdit(p.id)} className="ui-btn ui-btn-primary ui-btn-sm disabled:opacity-60">
                                        {savingId === p.id ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function EventTypesManager({
    items,
}: {
    items: Array<{ id: number; code: string; name: string; description: string | null }>;
}) {
    const router = useRouter();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [err, setErr] = useState('');

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr('');
        const res = await fetch('/api/admin/event-types', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description }),
        });
        const data = await res.json();
        if (!res.ok) {
            setErr(data.error || 'Gagal menambah jenis acara.');
            return;
        }
        setName('');
        setDescription('');
        router.refresh();
    };

    const remove = async (id: number) => {
        const res = await fetch(`/api/admin/event-types?id=${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json();
            setErr(data.error || 'Tidak dapat dihapus.');
            return;
        }
        router.refresh();
    };

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={create} className="ui-card space-y-3 p-5 lg:col-span-4">
                <h2 className="text-sm font-semibold">Tambah Jenis Acara</h2>
                {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}
                <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Misal: Wisuda / Tunangan" className="ui-input" />
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Deskripsi singkat" className="ui-input" />
                <button type="submit" className="ui-btn ui-btn-primary ui-btn-sm w-full">Simpan</button>
            </form>
            <div className="ui-card divide-y divide-cream-300 lg:col-span-8 dark:divide-zinc-800">
                {items.map((et) => (
                    <div key={et.id} className="flex items-center justify-between gap-4 p-5 text-sm">
                        <div>
                            <div className="font-semibold">{et.name}</div>
                            <div className="text-xs text-cocoa-500">{et.description || et.code}</div>
                        </div>
                        <button type="button" onClick={() => remove(et.id)} className="text-xs text-red-600 underline">Hapus</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ThemesManager({
    items,
    eventTypes,
}: {
    items: Array<{ id: number; name: string; slug: string; layoutStyle: string; navigationMode: string; basePrice: number; photoPrice: number; videoPrice: number; previewUrl: string | null }>;
    eventTypes: Array<{ id: number; name: string }>;
}) {
    const router = useRouter();
    const [form, setForm] = useState({
        name: '',
        event_type_id: String(eventTypes[0]?.id ?? ''),
        style_token: 'theme-crimson-ribbon',
        layout_style: 'editorial',
        opening_variant: 'envelope',
        overlay_variant: 'satin_ribbon',
        slide_bg_mode: 'photo_alternate',
        ribbon_variant: 'bow_top',
        cover_layout: 'full_bleed',
        card_elevation: 'deep',
        animation_variant: 'fade_up',
        map_style_variant: 'crimson',
        navigation_mode: 'scroll',
        base_price: '79000',
        photo_price: '25000',
        video_price: '20000',
    });
    const [previewFile, setPreviewFile] = useState<File | null>(null);
    const [err, setErr] = useState('');

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr('');
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (previewFile) fd.append('preview_image', previewFile);

        const res = await fetch('/api/admin/themes', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) {
            setErr(data.error || 'Gagal menyimpan tema.');
            return;
        }
        setForm({ ...form, name: '' });
        setPreviewFile(null);
        router.refresh();
    };

    const remove = async (id: number) => {
        const res = await fetch(`/api/admin/themes?id=${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json();
            setErr(data.error || 'Gagal menghapus tema.');
            return;
        }
        router.refresh();
    };

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={create} className="ui-card space-y-3 p-5 lg:col-span-5">
                <div>
                    <h2 className="text-sm font-semibold">Buat Tema Baru</h2>
                    <p className="mt-0.5 text-[11px] text-cocoa-500">Atur harga promo dan diskon coret di menu Promo agar modular.</p>
                </div>
                {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Nama tema baru" className="ui-input" />
                <select value={form.event_type_id} onChange={(e) => setForm({ ...form, event_type_id: e.target.value })} className="ui-input ui-select">
                    {eventTypes.map((et) => <option key={et.id} value={et.id}>{et.name}</option>)}
                </select>
                <div className="grid grid-cols-3 gap-2">
                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-cocoa-500">Harga Normal</label>
                        <input type="number" min={0} required value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} className="ui-input" />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-cocoa-500">Add-on Foto</label>
                        <input type="number" min={0} value={form.photo_price} onChange={(e) => setForm({ ...form, photo_price: e.target.value })} className="ui-input" />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-cocoa-500">Add-on Video</label>
                        <input type="number" min={0} value={form.video_price} onChange={(e) => setForm({ ...form, video_price: e.target.value })} className="ui-input" />
                    </div>
                </div>
                <select value={form.style_token} onChange={(e) => setForm({ ...form, style_token: e.target.value })} className="ui-input ui-select">
                    {Object.entries(THEME_STYLE_TOKENS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2.5">
                    <select value={form.layout_style} onChange={(e) => setForm({ ...form, layout_style: e.target.value })} className="ui-input ui-select">
                        {Object.entries(LAYOUT_STYLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.opening_variant} onChange={(e) => setForm({ ...form, opening_variant: e.target.value })} className="ui-input ui-select">
                        {Object.entries(OPENING_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.overlay_variant} onChange={(e) => setForm({ ...form, overlay_variant: e.target.value })} className="ui-input ui-select">
                        {Object.entries(OVERLAY_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.ribbon_variant} onChange={(e) => setForm({ ...form, ribbon_variant: e.target.value })} className="ui-input ui-select">
                        {Object.entries(RIBBON_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.slide_bg_mode} onChange={(e) => setForm({ ...form, slide_bg_mode: e.target.value })} className="ui-input ui-select">
                        {Object.entries(SLIDE_BG_MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.cover_layout} onChange={(e) => setForm({ ...form, cover_layout: e.target.value })} className="ui-input ui-select">
                        {Object.entries(COVER_LAYOUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.card_elevation} onChange={(e) => setForm({ ...form, card_elevation: e.target.value })} className="ui-input ui-select">
                        {Object.entries(CARD_ELEVATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={form.animation_variant} onChange={(e) => setForm({ ...form, animation_variant: e.target.value })} className="ui-input ui-select">
                        {Object.entries(ANIMATION_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                </div>
                <select value={form.map_style_variant} onChange={(e) => setForm({ ...form, map_style_variant: e.target.value })} className="ui-input ui-select">
                    {Object.entries(MAP_STYLE_VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select value={form.navigation_mode} onChange={(e) => setForm({ ...form, navigation_mode: e.target.value })} className="ui-input ui-select">
                    {Object.entries(NAVIGATION_MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>

                <ImageCropperInput label="Foto Pratinjau Tema" defaultAspect="4:5" onCropped={(f) => setPreviewFile(f)} buttonLabel="Crop Foto Pratinjau" />
                <button type="submit" className="ui-btn ui-btn-primary ui-btn-sm w-full">Simpan Tema</button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {items.map((t) => (
                    <div key={t.id} className="ui-card flex items-center gap-3.5 p-3.5">
                        <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-cream-200 dark:bg-zinc-800">
                            {t.previewUrl && <img src={t.previewUrl} alt={t.name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold">{t.name}</div>
                            <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">
                                {t.layoutStyle} • {t.navigationMode === 'book' ? 'Buku 3D' : 'Scroll'}
                            </div>
                            <div className="mt-0.5 text-xs font-semibold text-crimson-700 dark:text-crimson-300">
                                {formatRupiah(t.basePrice)}
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                                <Link href={`/admin/themes/${t.id}`} className="font-semibold text-crimson-700 underline dark:text-crimson-400">
                                    Edit Tema
                                </Link>
                                <a href={`/demo/${t.slug}`} target="_blank" rel="noopener noreferrer" className="text-cocoa-600 underline dark:text-zinc-300">
                                    Demo
                                </a>
                                <button type="button" onClick={() => remove(t.id)} className="text-red-600 underline">
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function MusicTracksManager({
    items,
}: {
    items: Array<{
        id: number;
        title: string;
        artist: string;
        filePath: string | null;
        youtubeUrl: string | null;
        startSeconds: number;
        isActive: boolean;
    }>;
}) {
    const router = useRouter();
    const [mode, setMode] = useState<'embed' | 'file'>('embed');
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [startSeconds, setStartSeconds] = useState('0');
    const [file, setFile] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState('');

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr('');
        if (mode === 'embed' && !youtubeUrl.trim()) {
            setErr('Masukkan tautan YouTube.');
            return;
        }
        if (mode === 'file' && !file) {
            setErr('Pilih file audio terlebih dahulu.');
            return;
        }

        setSaving(true);
        try {
            let res: Response;
            if (mode === 'embed') {
                res = await fetch('/api/admin/music-tracks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title,
                        artist,
                        youtubeUrl,
                        startSeconds: parseInt(startSeconds, 10) || 0,
                    }),
                });
            } else {
                const fd = new FormData();
                fd.append('title', title);
                fd.append('artist', artist);
                if (file) fd.append('audio_file', file);
                res = await fetch('/api/admin/music-tracks', { method: 'POST', body: fd });
            }
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal menyimpan musik.');
                return;
            }
            setTitle('');
            setArtist('');
            setYoutubeUrl('');
            setStartSeconds('0');
            setFile(null);
            router.refresh();
        } finally {
            setSaving(false);
        }
    };

    const toggle = async (id: number) => {
        await fetch('/api/admin/music-tracks', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });
        router.refresh();
    };

    const remove = async (id: number) => {
        await fetch(`/api/admin/music-tracks?id=${id}`, { method: 'DELETE' });
        router.refresh();
    };

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={submit} className="ui-card space-y-3.5 p-5 lg:col-span-4">
                <h2 className="text-sm font-semibold">Tambah Musik Latar</h2>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-crimson-50 p-1 dark:bg-zinc-900">
                    <button
                        type="button"
                        onClick={() => setMode('embed')}
                        className={`rounded-lg py-1.5 text-xs font-medium transition ${
                            mode === 'embed' ? 'bg-crimson-700 text-white shadow-sm' : 'text-cocoa-600 dark:text-zinc-300'
                        }`}
                    >
                        Embed URL
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('file')}
                        className={`rounded-lg py-1.5 text-xs font-medium transition ${
                            mode === 'file' ? 'bg-crimson-700 text-white shadow-sm' : 'text-cocoa-600 dark:text-zinc-300'
                        }`}
                    >
                        Unggah MP3
                    </button>
                </div>
                {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}
                <div>
                    <label className="ui-label">Judul Lagu</label>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Misal: Akad" className="ui-input mt-1" />
                </div>
                <div>
                    <label className="ui-label">Artis / Musisi</label>
                    <input value={artist} onChange={(e) => setArtist(e.target.value)} required placeholder="Misal: Payung Teduh" className="ui-input mt-1" />
                </div>
                {mode === 'embed' ? (
                    <>
                        <div>
                            <label className="ui-label">Link Embed / YouTube</label>
                            <input
                                value={youtubeUrl}
                                onChange={(e) => setYoutubeUrl(e.target.value)}
                                required
                                placeholder="https://youtu.be/..."
                                className="ui-input mt-1"
                            />
                        </div>
                        <div>
                            <label className="ui-label">Mulai di Detik ke</label>
                            <input
                                type="number"
                                min={0}
                                value={startSeconds}
                                onChange={(e) => setStartSeconds(e.target.value)}
                                className="ui-input mt-1"
                            />
                        </div>
                    </>
                ) : (
                    <div>
                        <label className="ui-label">File Audio (Maks 12 MB)</label>
                        <input type="file" accept="audio/*" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="ui-file mt-1" />
                    </div>
                )}
                <button type="submit" disabled={saving} className="ui-btn ui-btn-primary ui-btn-sm w-full">
                    {saving ? 'Menyimpan...' : 'Simpan Musik'}
                </button>
            </form>

            <div className="ui-card divide-y divide-cream-300 lg:col-span-8 dark:divide-zinc-800">
                {items.length === 0 ? (
                    <div className="p-8 text-center text-xs text-cocoa-500">Belum ada musik tersimpan.</div>
                ) : (
                    items.map((m) => (
                        <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 p-5 text-sm">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold">{m.title}</span>
                                    <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-medium text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                                        {m.youtubeUrl ? `Embed (${m.startSeconds}s)` : 'Audio File'}
                                    </span>
                                    {!m.isActive && (
                                        <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                                            Nonaktif
                                        </span>
                                    )}
                                </div>
                                <div className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">{m.artist}</div>
                                {m.youtubeUrl && (
                                    <div className="mt-0.5 truncate text-[11px] text-cocoa-400">{m.youtubeUrl}</div>
                                )}
                            </div>
                            <div className="flex shrink-0 gap-3 text-xs">
                                <button type="button" onClick={() => toggle(m.id)} className="underline">{m.isActive ? 'Nonaktifkan' : 'Aktifkan'}</button>
                                <button type="button" onClick={() => remove(m.id)} className="text-red-600 underline">Hapus</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export function UsersManager({
    items,
}: {
    items: Array<{ id: number; name: string; email: string; phone: string | null; role: string; isActive: boolean }>;
}) {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [err, setErr] = useState('');
    const [msg, setMsg] = useState('');
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'customer' as 'admin' | 'customer' });
    const [editId, setEditId] = useState<number | null>(null);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [passwordDraft, setPasswordDraft] = useState('');
    const selectedUser = items.find((u) => u.id === selectedUserId) ?? null;

    const run = async (id: number | null, action: () => Promise<void>) => {
        setBusyId(id);
        setErr('');
        setMsg('');
        try {
            await action();
        } finally {
            setBusyId(null);
        }
    };

    const createUser = async (e: React.FormEvent) => {
        e.preventDefault();
        await run(-1, async () => {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal menambah pengguna.');
                return;
            }
            setForm({ name: '', email: '', phone: '', password: '', role: 'customer' });
            setOpen(false);
            setMsg('Akun berhasil ditambahkan.');
            router.refresh();
        });
    };

    const patchUser = async (id: number, payload: Record<string, unknown>, okMessage: string) => {
        await run(id, async () => {
            const res = await fetch(`/api/admin/users/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal memperbarui pengguna.');
                return;
            }
            setMsg(okMessage);
            setEditId(null);
            setPasswordDraft('');
            router.refresh();
        });
    };

    const q = search.trim().toLowerCase();
    const filtered = items.filter(
        (u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.phone || '').toLowerCase().includes(q),
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-cocoa-500 dark:text-zinc-400">Kelola akun admin dan pelanggan.</p>
                <button type="button" onClick={() => { setOpen((v) => !v); setErr(''); setMsg(''); }} className="ui-btn ui-btn-primary ui-btn-sm">
                    {open ? 'Tutup Form' : 'Tambah Akun'}
                </button>
            </div>

            {open && (
                <form onSubmit={createUser} className="ui-card space-y-3 p-5">
                    <div>
                        <h2 className="text-sm font-semibold">Akun Baru</h2>
                        <p className="mt-1 text-xs text-cocoa-500 dark:text-zinc-400">Buat akun admin atau pelanggan. Kata sandi bisa diatur ulang kapan saja.</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Nama lengkap" className="ui-input" />
                        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="Email" className="ui-input" />
                        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="WhatsApp 08... (opsional)" className="ui-input" />
                        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'admin' | 'customer' })} className="ui-input">
                            <option value="customer">Pelanggan</option>
                            <option value="admin">Admin</option>
                        </select>
                        <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} placeholder="Kata sandi awal (min. 8 karakter)" className="ui-input sm:col-span-2" />
                    </div>
                    {err && <p className="text-xs text-red-600">{err}</p>}
                    <div className="flex items-center gap-2">
                        <button type="submit" disabled={busyId === -1} className="ui-btn ui-btn-primary ui-btn-sm disabled:opacity-60">
                            {busyId === -1 ? 'Menyimpan...' : 'Simpan Akun'}
                        </button>
                        <button type="button" onClick={() => setOpen(false)} className="ui-btn ui-btn-secondary ui-btn-sm">Batal</button>
                    </div>
                </form>
            )}

            {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">{msg}</div>}
            {err && !open && <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-200">{err}</div>}

            <div className="ui-card overflow-hidden">
                <div className="flex flex-col gap-2.5 border-b border-cream-300 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4 dark:border-zinc-800">
                    <h2 className="text-sm font-semibold">Akun Pengguna ({filtered.length})</h2>
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama, email, atau nomor..."
                        className="ui-input w-full sm:max-w-xs"
                    />
                </div>
                <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                    {filtered.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-cocoa-500">Tidak ada pengguna yang cocok.</div>
                    ) : (
                        filtered.map((u) => (
                            <button
                                key={u.id}
                                type="button"
                                onClick={() => {
                                    setSelectedUserId(u.id);
                                    setEditId(null);
                                    setPasswordDraft('');
                                    setErr('');
                                    setMsg('');
                                }}
                                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-cream-100/70 sm:px-5 sm:py-3.5 dark:hover:bg-zinc-900/60"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="truncate text-xs font-semibold sm:text-sm text-cocoa-900 dark:text-zinc-100">{u.name}</span>
                                        <span
                                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                u.role === 'admin'
                                                    ? 'bg-crimson-100 text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300'
                                                    : 'bg-cream-200 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                            }`}
                                        >
                                            {u.role === 'admin' ? 'Admin' : 'Pelanggan'}
                                        </span>
                                    </div>
                                    <div className="mt-0.5 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                        {u.email}{u.phone ? ` · ${u.phone}` : ''}
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${u.isActive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'}`}>
                                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <ChevronRight className="h-4 w-4 text-cocoa-400" />
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {selectedUser && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
                    onClick={() => setSelectedUserId(null)}
                >
                    <div
                        className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-[0_24px_60px_-14px_rgba(24,24,27,0.45)] sm:rounded-3xl dark:bg-[#17171c]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-cream-300 pb-3 dark:border-zinc-800">
                            <div className="min-w-0">
                                <div className="truncate text-sm font-semibold">{selectedUser.name}</div>
                                <div className="mt-0.5 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                    {selectedUser.email}{selectedUser.phone ? ` · ${selectedUser.phone}` : ''}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedUserId(null)}
                                aria-label="Tutup detail"
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-200 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    disabled={busyId === selectedUser.id}
                                    onClick={() => patchUser(selectedUser.id, { action: 'toggle_active' }, selectedUser.isActive ? 'Akun dinonaktifkan.' : 'Akun diaktifkan.')}
                                    className="ui-btn ui-btn-secondary ui-btn-sm flex-1 disabled:opacity-60"
                                >
                                    {busyId === selectedUser.id ? 'Memproses...' : selectedUser.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>
                                <button
                                    type="button"
                                    disabled={busyId === selectedUser.id}
                                    onClick={() => patchUser(selectedUser.id, { action: 'set_role', role: selectedUser.role === 'admin' ? 'customer' : 'admin' }, 'Peran pengguna diperbarui.')}
                                    className="ui-btn ui-btn-secondary ui-btn-sm flex-1 disabled:opacity-60"
                                >
                                    {selectedUser.role === 'admin' ? 'Jadikan Pelanggan' : 'Jadikan Admin'}
                                </button>
                            </div>

                            <div className="space-y-2 border-t border-cream-300 pt-3 dark:border-zinc-800">
                                <button
                                    type="button"
                                    onClick={() => { setEditId(editId === selectedUser.id ? null : selectedUser.id); setPasswordDraft(''); }}
                                    className="ui-btn ui-btn-secondary ui-btn-sm w-full"
                                >
                                    {editId === selectedUser.id ? 'Tutup Form Sandi' : 'Atur Ulang Kata Sandi'}
                                </button>
                                {editId === selectedUser.id && (
                                    <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                                        <input
                                            type="password"
                                            value={passwordDraft}
                                            onChange={(e) => setPasswordDraft(e.target.value)}
                                            placeholder="Sandi baru (min. 8 karakter)"
                                            className="ui-input"
                                        />
                                        <button
                                            type="button"
                                            disabled={busyId === selectedUser.id}
                                            onClick={() => patchUser(selectedUser.id, { action: 'reset_password', password: passwordDraft }, 'Kata sandi berhasil diperbarui.')}
                                            className="ui-btn ui-btn-primary ui-btn-sm shrink-0 disabled:opacity-60"
                                        >
                                            Simpan
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const INV_STATUS_LABELS: Record<string, string> = {
    draft: 'Draft',
    pending_payment: 'Menunggu Bayar',
    active: 'Aktif',
    expired: 'Kedaluwarsa',
    suspended: 'Ditangguhkan',
};

function invBadgeClass(status: string): string {
    if (status === 'active') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300';
    if (status === 'pending_payment') return 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300';
    if (status === 'expired' || status === 'suspended') return 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300';
    return 'bg-cream-200 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300';
}

export function InvitationsManager({
    items,
}: {
    items: Array<{
        id: number;
        title: string;
        slug: string;
        shareUrl: string;
        ownerName: string;
        ownerEmail: string;
        ownerPhone: string | null;
        themeName: string;
        eventDate: string | null;
        expiresAt: string | null;
        createdAt: string;
        guestCount: number;
        status: string;
    }>;
}) {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const selected = items.find((i) => i.id === selectedId) ?? null;

    const updateStatus = async (id: number, status: string) => {
        setBusyId(id);
        try {
            await fetch(`/api/admin/invitations/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            router.refresh();
        } finally {
            setBusyId(null);
        }
    };

    const removeInvitation = async (id: number) => {
        if (!window.confirm('Hapus undangan ini secara permanen beserta semua tamu dan pesannya?')) {
            return;
        }
        setBusyId(id);
        try {
            const res = await fetch(`/api/admin/invitations/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setSelectedId(null);
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    const copyLink = async (id: number, url: string) => {
        try {
            await navigator.clipboard.writeText(url);
            setCopiedId(id);
            window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
        } catch {
            return;
        }
    };

    const q = search.trim().toLowerCase();
    const filtered = items.filter((inv) => {
        const matchStatus = statusFilter === 'all' || inv.status === statusFilter;
        const matchQuery =
            !q ||
            inv.title.toLowerCase().includes(q) ||
            inv.slug.toLowerCase().includes(q) ||
            inv.ownerName.toLowerCase().includes(q) ||
            inv.ownerEmail.toLowerCase().includes(q);
        return matchStatus && matchQuery;
    });

    return (
        <>
            <div className="ui-card overflow-hidden">
                <div className="space-y-3 border-b border-cream-300 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-zinc-800">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-sm font-semibold">Semua Undangan ({filtered.length})</h2>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul, tautan, atau pemilik..."
                            className="ui-input w-full sm:max-w-xs"
                        />
                    </div>
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                        {[
                            { k: 'all', l: 'Semua' },
                            { k: 'active', l: 'Aktif' },
                            { k: 'draft', l: 'Draft' },
                            { k: 'pending_payment', l: 'Menunggu Bayar' },
                            { k: 'expired', l: 'Kedaluwarsa' },
                            { k: 'suspended', l: 'Ditangguhkan' },
                        ].map((st) => (
                            <button
                                key={st.k}
                                type="button"
                                onClick={() => setStatusFilter(st.k)}
                                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                    statusFilter === st.k
                                        ? 'bg-crimson-700 text-white'
                                        : 'bg-crimson-50 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                }`}
                            >
                                {st.l}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                    {filtered.length === 0 ? (
                        <div className="p-8 text-center text-xs text-cocoa-500">Belum ada undangan yang sesuai.</div>
                    ) : (
                        filtered.map((inv) => (
                            <button
                                key={inv.id}
                                type="button"
                                onClick={() => setSelectedId(inv.id)}
                                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-cream-100/70 sm:px-5 sm:py-3.5 dark:hover:bg-zinc-900/60"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="truncate text-xs font-semibold sm:text-sm">{inv.title}</span>
                                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${invBadgeClass(inv.status)}`}>
                                            {INV_STATUS_LABELS[inv.status] || inv.status}
                                        </span>
                                    </div>
                                    <div className="mt-0.5 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                        /{inv.slug} · {inv.ownerName}
                                    </div>
                                    <div className="mt-0.5 truncate text-[11px] text-cocoa-400 dark:text-zinc-500">
                                        Tema {inv.themeName} · {inv.guestCount} tamu
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-cocoa-400" />
                            </button>
                        ))
                    )}
                </div>
            </div>

            {selected && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
                    onClick={() => setSelectedId(null)}
                >
                    <div
                        className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-[0_24px_60px_-14px_rgba(24,24,27,0.45)] sm:rounded-3xl dark:bg-[#17171c]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-cream-300 pb-3.5 dark:border-zinc-800">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="truncate text-sm font-semibold">{selected.title}</span>
                                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${invBadgeClass(selected.status)}`}>
                                        {INV_STATUS_LABELS[selected.status] || selected.status}
                                    </span>
                                </div>
                                <div className="mt-1 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                    {selected.ownerName} · {selected.ownerEmail}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedId(null)}
                                aria-label="Tutup detail"
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-200 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4 text-xs">
                            <div className="rounded-2xl border border-cream-300 bg-cream-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                                <div className="text-[11px] text-cocoa-400">Tautan Undangan</div>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className="min-w-0 flex-1 truncate font-medium text-cocoa-900 dark:text-zinc-100">{selected.shareUrl}</span>
                                    <button
                                        type="button"
                                        onClick={() => void copyLink(selected.id, selected.shareUrl)}
                                        className="ui-btn ui-btn-secondary ui-btn-sm shrink-0"
                                    >
                                        {copiedId === selected.id ? 'Tersalin ✓' : 'Salin Link'}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-cream-300 pb-3 dark:border-zinc-800">
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Tema</div>
                                    <div className="font-medium text-cocoa-800 dark:text-zinc-200">{selected.themeName}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Tamu Terdaftar</div>
                                    <div className="font-medium tabular-nums text-cocoa-800 dark:text-zinc-200">{selected.guestCount} tamu</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Tanggal Acara</div>
                                    <div className="text-cocoa-800 dark:text-zinc-200">{selected.eventDate || '-'}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Masa Aktif</div>
                                    <div className="text-cocoa-800 dark:text-zinc-200">{selected.expiresAt || 'Belum aktif'}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <a
                                    href={selected.status === 'active' ? `/${selected.slug}` : `/preview/${selected.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ui-btn ui-btn-primary ui-btn-sm"
                                >
                                    {selected.status === 'active' ? 'Buka Undangan' : 'Buka Pratinjau'}
                                </a>
                                <a
                                    href={`https://wa.me/${selected.ownerPhone ? toWhatsappIntl(selected.ownerPhone) : ''}?text=${encodeURIComponent(`Halo ${selected.ownerName}, berikut tautan undangan ${selected.title}: ${selected.shareUrl}`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ui-btn ui-btn-secondary ui-btn-sm"
                                >
                                    Kirim ke WhatsApp
                                </a>
                                <a href={`/invitations/${selected.id}/edit`} className="ui-btn ui-btn-secondary ui-btn-sm">
                                    Edit Undangan
                                </a>
                                <a href={`/invitations/${selected.id}/guests`} className="ui-btn ui-btn-secondary ui-btn-sm">
                                    Kelola Tamu &amp; QR
                                </a>
                            </div>

                            <div className="space-y-2 border-t border-cream-300 pt-3 dark:border-zinc-800">
                                <label className="block text-[11px] font-medium text-cocoa-500 dark:text-zinc-400">Status Undangan</label>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={selected.status}
                                        disabled={busyId === selected.id}
                                        onChange={(e) => void updateStatus(selected.id, e.target.value)}
                                        className="ui-input ui-select flex-1"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="pending_payment">Menunggu Bayar</option>
                                        <option value="active">Aktif</option>
                                        <option value="expired">Kedaluwarsa</option>
                                        <option value="suspended">Ditangguhkan</option>
                                    </select>
                                    <button
                                        type="button"
                                        disabled={busyId === selected.id}
                                        onClick={() => void removeInvitation(selected.id)}
                                        className="rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:hover:bg-red-950/30"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
