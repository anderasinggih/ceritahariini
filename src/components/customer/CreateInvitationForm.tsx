'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { formatRupiah, slugify } from '@/lib/format';
import { ThemeCoverArt } from '@/components/landing/ThemeCoverArt';

interface CreateInvitationFormProps {
    initialThemeSlug?: string | null;
    eventTypes: Array<{ id: number; name: string }>;
    themes: Array<{
        id: number;
        name: string;
        slug: string;
        eventTypeId: number | null;
        styleToken: string;
        layoutStyle: string;
        basePrice: number;
        strikePrice: number | null;
        photoPrice: number;
        videoPrice: number;
        previewUrl: string | null;
        previewTitle: string;
        previewSubtitle: string;
        previewBadge: string;
    }>;
}

export function CreateInvitationForm({ initialThemeSlug, eventTypes, themes }: CreateInvitationFormProps) {
    const router = useRouter();
    const presetTheme = initialThemeSlug
        ? themes.find((t) => t.slug === initialThemeSlug) ?? null
        : null;
    const initialEventTypeId =
        presetTheme?.eventTypeId && eventTypes.some((e) => e.id === presetTheme.eventTypeId)
            ? presetTheme.eventTypeId
            : eventTypes[0]?.id ?? 0;

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugEdited, setSlugEdited] = useState(false);
    const [slugNote, setSlugNote] = useState('');
    const [slugTaken, setSlugTaken] = useState(false);
    const [eventTypeId, setEventTypeId] = useState<number>(initialEventTypeId);
    const [showAllThemes, setShowAllThemes] = useState(false);
    const [themeId, setThemeId] = useState<number>(presetTheme?.id ?? themes[0]?.id ?? 0);
    const [eventDate, setEventDate] = useState('');
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');
    const [busy, setBusy] = useState(false);

    const titleInputRef = useRef<HTMLInputElement | null>(null);
    const slugInputRef = useRef<HTMLInputElement | null>(null);
    const formRef = useRef<HTMLFormElement | null>(null);

    useEffect(() => {
        if (!toast) {
            return;
        }
        const timer = window.setTimeout(() => setToast(''), 4000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const showValidationError = (message: string, target?: 'title' | 'slug') => {
        setError(message);
        setToast(message);
        if (target === 'title' && titleInputRef.current) {
            titleInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            titleInputRef.current.focus({ preventScroll: true });
            return;
        }
        if (target === 'slug' && slugInputRef.current) {
            slugInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            slugInputRef.current.focus({ preventScroll: true });
            return;
        }
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    useEffect(() => {
        const clean = slugify(slug);
        if (clean.length < 3) {
            setSlugNote('');
            setSlugTaken(false);
            return;
        }
        let cancelled = false;
        const timer = window.setTimeout(async () => {
            const res = await fetch(`/api/customer/invitations/suggest-slug?slug=${encodeURIComponent(clean)}`);
            if (!res.ok || cancelled) {
                return;
            }
            const data = (await res.json()) as { slug?: string; available?: boolean; adjusted?: boolean };
            if (cancelled || !data.slug) {
                return;
            }
            if (data.adjusted) {
                if (!slugEdited) {
                    setSlug(data.slug);
                    setSlugTaken(false);
                    setSlugNote(`Tautan sudah dipakai, otomatis disesuaikan ke ${data.slug}`);
                } else {
                    setSlugTaken(true);
                    setSlugNote(`Sudah dipakai. Coba ${data.slug}`);
                }
            } else {
                setSlugTaken(false);
                setSlugNote('Tautan tersedia');
            }
        }, 350);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [slug, slugEdited]);

    const matchingThemes = themes.filter((t) => t.eventTypeId === eventTypeId || t.eventTypeId === null);
    const visibleThemes = showAllThemes || matchingThemes.length === 0 ? themes : matchingThemes;
    const selectedTheme = themes.find((t) => t.id === themeId) ?? visibleThemes[0];

    const handleEventTypeChange = (nextId: number) => {
        setEventTypeId(nextId);
        const firstForType = themes.find((t) => t.eventTypeId === nextId);
        if (firstForType) {
            setThemeId(firstForType.id);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setToast('');

        const cleanTitle = title.trim();
        const cleanSlug = slugify(slug || cleanTitle);

        if (cleanTitle.length < 2) {
            showValidationError('Judul acara minimal 2 karakter.', 'title');
            return;
        }
        if (cleanSlug.length < 3) {
            showValidationError('Alamat tautan minimal 3 karakter.', 'slug');
            return;
        }
        if (slugTaken) {
            showValidationError('Alamat tautan sudah dipakai undangan lain.', 'slug');
            return;
        }

        setBusy(true);
        try {
            const res = await fetch('/api/customer/invitations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: cleanTitle, slug: cleanSlug, eventTypeId, themeId, eventDate: eventDate || null }),
            });
            const data = await res.json();
            if (!res.ok) {
                const msg = data.error || 'Gagal membuat undangan.';
                showValidationError(msg, msg.toLowerCase().includes('tautan') ? 'slug' : undefined);
                return;
            }
            router.push(`/invitations/${data.id}/edit`);
        } catch {
            showValidationError('Gangguan koneksi ke server. Coba lagi.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="max-w-4xl space-y-6 pb-28">
            {toast && (
                <div
                    role="alert"
                    className="safe-top-pill fixed left-1/2 z-50 flex w-[min(calc(100%-2rem),420px)] -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-red-200 bg-white/95 px-4 py-3 text-xs font-medium text-red-800 shadow-[0_14px_38px_-10px_rgba(24,24,27,0.28)] backdrop-blur-xl dark:border-red-900/60 dark:bg-[#1f1719]/95 dark:text-red-200"
                >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1">{toast}</span>
                    <button
                        type="button"
                        onClick={() => setToast('')}
                        aria-label="Tutup peringatan"
                        className="shrink-0 cursor-pointer rounded-full p-1 opacity-70 hover:opacity-100"
                    >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                </div>
            )}

            {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:bg-red-950/50 dark:text-red-200">{error}</div>}

            <div className="ui-card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <div>
                    <label className="ui-label">Judul Acara / Nama Mempelai</label>
                    <input
                        ref={titleInputRef}
                        value={title}
                        onChange={(e) => {
                            const nextTitle = e.target.value;
                            setTitle(nextTitle);
                            if (!slugEdited) {
                                setSlug(slugify(nextTitle));
                                setSlugNote('');
                                setSlugTaken(false);
                            }
                        }}
                        required
                        placeholder="Misal: Andera & Dewi"
                        className="ui-input mt-1.5"
                    />
                </div>
                <div>
                    <label className="ui-label">Alamat Tautan (Slug)</label>
                    <input
                        ref={slugInputRef}
                        value={slug}
                        onChange={(e) => {
                            const raw = e.target.value;
                            const next = slugify(raw);
                            setSlug(next);
                            setSlugEdited(raw.trim() !== '');
                            setSlugNote('');
                            setSlugTaken(false);
                        }}
                        required
                        placeholder="andera-dewi"
                        className="ui-input mt-1.5"
                    />
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <span className="truncate text-cocoa-500 dark:text-zinc-400">
                            ceritahariini.my.id/{slug || 'andera-dewi'}
                        </span>
                        {slugNote && (
                            <span className={slugTaken ? 'font-medium text-amber-600 dark:text-amber-400' : 'font-medium text-emerald-700 dark:text-emerald-400'}>
                                {slugNote}
                            </span>
                        )}
                    </div>
                </div>
                <div>
                    <label className="ui-label">Jenis Acara</label>
                    <select value={eventTypeId} onChange={(e) => handleEventTypeChange(Number(e.target.value))} className="ui-input ui-select mt-1.5">
                        {eventTypes.map((et) => (
                            <option key={et.id} value={et.id}>{et.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="ui-label">Tanggal Acara (opsional)</label>
                    <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="ui-input mt-1.5" />
                </div>
            </div>

            <div className="ui-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-semibold">Pilih Tema</h2>
                        <p className="text-[11px] text-cocoa-500 dark:text-zinc-400">
                            Terpilih: <strong className="text-cocoa-900 dark:text-zinc-100">{selectedTheme?.name || '-'}</strong>
                        </p>
                        <p className="mt-1 text-[11px] text-cocoa-500 dark:text-zinc-400">
                            Harga yang tampil adalah harga dasar tema. Pilihan pakai foto atau video bisa dipilih nanti saat pembayaran.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowAllThemes((v) => !v)}
                        className="rounded-full bg-crimson-50 px-3 py-1.5 text-[11px] font-medium text-crimson-800 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                        {showAllThemes ? 'Sesuai Acara Saja' : `Lihat Semua (${themes.length})`}
                    </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {visibleThemes.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setThemeId(t.id)}
                            className={`${t.styleToken} overflow-hidden rounded-xl border text-left transition ${
                                themeId === t.id
                                    ? 'border-crimson-700 ring-2 ring-crimson-700'
                                    : 'border-cream-300 dark:border-zinc-800'
                            }`}
                        >
                            <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream-200 dark:bg-zinc-900">
                                <ThemeCoverArt theme={t} />
                            </div>
                            <div className="p-2.5">
                                <div className="truncate text-xs font-semibold">{t.name}</div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px]">
                                    {t.strikePrice && t.strikePrice > t.basePrice && (
                                        <span className="text-cocoa-400 line-through tabular-nums">{formatRupiah(t.strikePrice)}</span>
                                    )}
                                    <span className="font-semibold text-crimson-700 tabular-nums dark:text-crimson-300">{formatRupiah(t.basePrice)}</span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="ui-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-cocoa-900 dark:text-zinc-100">
                        {title.trim() || 'Isi judul acara dulu'}
                    </div>
                    <div className="truncate text-[11px] text-cocoa-500 dark:text-zinc-400">
                        Tema: {selectedTheme?.name || '-'}
                    </div>
                </div>
                <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md shrink-0">
                    {busy ? 'Membuat...' : 'Lanjut Edit →'}
                </button>
            </div>
        </form>
    );
}
