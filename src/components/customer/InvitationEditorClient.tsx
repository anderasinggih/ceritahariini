'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
    Calendar,
    Camera,
    Check,
    ChevronDown,
    Eye,
    EyeOff,
    Film,
    Gift,
    ImagePlus,
    Layers,
    Loader2,
    MapPin,
    Music,
    Palette,
    Plus,
    Save,
    Sparkles,
    Trash2,
    Type,
    Users,
    X,
} from 'lucide-react';
import { compressImageClient } from '@/lib/client-image';
import { formatRupiah } from '@/lib/format';
import { ImageCropperInput } from '@/components/ui/ImageCropperModal';

interface EditorSection {
    sectionKey: string;
    title: string;
    isEnabled: boolean;
    sortOrder: number;
    contentJson: Record<string, string>;
}

interface EditorProps {
    invitation: {
        id: number;
        title: string;
        slug: string;
        themeId: number;
        eventDate: string | null;
        coverUrl: string | null;
        ogCoverUrl: string | null;
        coverVideoUrl?: string | null;
        musicTrackId: number | null;
        youtubeMusicUrl: string | null;
        youtubeMusicStartSeconds: number;
        status: string;
        maxGalleryPhotos: number | null;
    };
    sections: EditorSection[];
    events: Array<{
        id: number;
        name: string;
        eventDate: string;
        startTime: string;
        endTime: string | null;
        venueName: string;
        venueAddress: string;
        mapUrl: string | null;
    }>;
    galleries: Array<{ id: number; imageUrl: string; caption: string | null }>;
    gifts: Array<{
        id: number;
        type: string;
        providerName: string;
        accountNumber: string;
        accountHolder: string;
    }>;
    themes: Array<{ id: number; name: string; styleToken: string; basePrice?: number }>;
    musicTracks: Array<{ id: number; title: string; artist: string }>;
}

type EditorTab = 'info' | 'teks' | 'jadwal' | 'foto' | 'hadiah';

const TRANSITION_LABELS: Record<string, string> = {
    auto: 'Otomatis',
    zoom: 'Zoom Halus',
    fade: 'Fade Halus',
    pan_left: 'Geser Kiri',
    pan_right: 'Geser Kanan',
};

const STATUS_BADGE: Record<string, string> = {
    draft: 'Draft',
    pending_payment: 'Menunggu Bayar',
    active: 'Aktif',
    expired: 'Kedaluwarsa',
};

const TIPS_STORAGE_KEY = 'ceritahari_editor_seen_tips_v1';

const TAB_TUTORS: Record<EditorTab, string> = {
    info: 'Isi judul acara, link undangan, tanggal utama, dan pilih tema atau musik latar terlebih dahulu.',
    teks: 'Ketuk salah satu halaman untuk mengubah teksnya, atau ketuk tombol Latar & Tampil di kanan.',
    jadwal: 'Tambahkan sesi acara seperti akad atau resepsi, lalu tempel link Google Maps agar tombol rute aktif.',
    foto: 'Foto diperkecil otomatis di HP kamu sebelum diunggah biar cepat dan ringan. Bisa pilih banyak foto sekaligus.',
    hadiah: 'Masukkan nomor rekening, e-wallet, atau alamat kado jika ingin menampilkan tanda kasih untuk tamu.',
};

export function InvitationEditorClient({
    invitation,
    sections: initialSections,
    events: initialEvents,
    galleries: initialGalleries,
    gifts: initialGifts,
    themes,
    musicTracks,
}: EditorProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<EditorTab>('info');
    const [title, setTitle] = useState(invitation.title);
    const [slug, setSlug] = useState(invitation.slug);
    const [themeId, setThemeId] = useState(invitation.themeId);
    const [eventDate, setEventDate] = useState(invitation.eventDate || '');
    const [coverUrl, setCoverUrl] = useState(invitation.coverUrl || '');
    const [ogCoverUrl, setOgCoverUrl] = useState(invitation.ogCoverUrl || '');
    const [coverVideoUrl, setCoverVideoUrl] = useState(invitation.coverVideoUrl || '');
    const [musicTrackId, setMusicTrackId] = useState(invitation.musicTrackId ? String(invitation.musicTrackId) : '');
    const [youtubeUrl, setYoutubeUrl] = useState(invitation.youtubeMusicUrl || '');
    const [ytSeconds, setYtSeconds] = useState(String(invitation.youtubeMusicStartSeconds || 0));
    const [sections, setSections] = useState<EditorSection[]>(initialSections);
    const [events, setEvents] = useState(initialEvents);
    const [galleries, setGalleries] = useState(initialGalleries);
    const [gifts, setGifts] = useState(initialGifts);

    const [expandedKey, setExpandedKey] = useState<string>(initialSections[0]?.sectionKey || 'cover');
    const [photoSheetKey, setPhotoSheetKey] = useState<string | null>(null);
    const [hostPhotoPicker, setHostPhotoPicker] = useState<'primary_photo' | 'secondary_photo' | null>(null);

    const [evForm, setEvForm] = useState({
        name: '',
        eventDate: invitation.eventDate || '',
        startTime: '09:00',
        endTime: '12:00',
        venueName: '',
        venueAddress: '',
        mapUrl: '',
    });
    const [giftForm, setGiftForm] = useState({
        type: 'bank',
        providerName: '',
        accountNumber: '',
        accountHolder: '',
    });
    const [galleryCaption, setGalleryCaption] = useState('');
    const [statusMsg, setStatusMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [saving, setSaving] = useState(false);
    const [uploadingVideo, setUploadingVideo] = useState(false);
    const [uploadingOgCover, setUploadingOgCover] = useState(false);
    const [uploadingBatch, setUploadingBatch] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number; phase: 'compress' | 'upload' } | null>(null);
    const [tipsReady, setTipsReady] = useState(false);
    const [seenTabs, setSeenTabs] = useState<Partial<Record<EditorTab, boolean>>>({});

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(TIPS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as Partial<Record<EditorTab, boolean>>;
                if (parsed && typeof parsed === 'object') {
                    setSeenTabs(parsed);
                }
            }
        } catch {
            setSeenTabs({});
        } finally {
            setTipsReady(true);
        }
    }, []);

    const markTabSeen = (tab: EditorTab) => {
        setSeenTabs((prev) => {
            if (prev[tab]) return prev;
            const next = { ...prev, [tab]: true };
            try {
                window.localStorage.setItem(TIPS_STORAGE_KEY, JSON.stringify(next));
            } catch {
                return next;
            }
            return next;
        });
    };

    const switchTab = (nextTab: EditorTab) => {
        if (nextTab === activeTab) return;
        markTabSeen(activeTab);
        setActiveTab(nextTab);
    };

    const currentTheme = themes.find((t) => t.id === themeId) ?? themes[0];
    const allPhotoOptions = [
        ...(coverUrl ? [{ url: coverUrl, label: 'Foto Sampul' }] : []),
        ...galleries.map((g, idx) => ({ url: g.imageUrl, label: g.caption || `Galeri #${idx + 1}` })),
    ];

    const updateSectionField = (sectionKey: string, field: string, value: string) => {
        setSections((prev) =>
            prev.map((s) =>
                s.sectionKey === sectionKey
                    ? { ...s, contentJson: { ...s.contentJson, [field]: value } }
                    : s,
            ),
        );
    };

    const toggleSection = (sectionKey: string) => {
        if (sectionKey === 'cover') return;
        setSections((prev) =>
            prev.map((s) => (s.sectionKey === sectionKey ? { ...s, isEnabled: !s.isEnabled } : s)),
        );
    };

    const toggleSlidePhoto = (sectionKey: string, url: string) => {
        setSections((prev) =>
            prev.map((s) => {
                if (s.sectionKey !== sectionKey) return s;
                const currentList = (s.contentJson?.bg_photos || '')
                    .split(',')
                    .map((x) => x.trim())
                    .filter(Boolean);
                const exists = currentList.includes(url);
                const nextList = exists ? currentList.filter((x) => x !== url) : [...currentList, url];
                return {
                    ...s,
                    contentJson: {
                        ...s.contentJson,
                        bg_mode: nextList.length > 0 ? 'custom' : 'auto',
                        bg_photos: nextList.join(','),
                    },
                };
            }),
        );
    };

    const saveAll = async () => {
        setSaving(true);
        setStatusMsg('');
        setErrorMsg('');
        try {
            const res = await fetch(`/api/customer/invitations/${invitation.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    slug,
                    themeId,
                    eventDate: eventDate || null,
                    musicTrackId: musicTrackId ? Number(musicTrackId) : null,
                    youtubeMusicUrl: youtubeUrl.trim() || null,
                    youtubeMusicStartSeconds: parseInt(ytSeconds, 10) || 0,
                    sections,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'Gagal menyimpan perubahan.');
                return;
            }
            setStatusMsg('Semua perubahan tersimpan.');
            router.refresh();
        } finally {
            setSaving(false);
        }
    };

    const uploadCover = async (file: File) => {
        setErrorMsg('');
        setStatusMsg('');
        const compressed = await compressImageClient(file, { maxDimension: 1400, quality: 0.82 });
        const fd = new FormData();
        fd.append('cover_image', compressed);
        const res = await fetch(`/api/customer/invitations/${invitation.id}`, { method: 'PUT', body: fd });
        const data = await res.json();
        if (!res.ok) {
            setErrorMsg(data.error || 'Gagal mengunggah sampul.');
            return;
        }
        if (data.coverImagePath) {
            setCoverUrl(`/uploads/${data.coverImagePath}`);
        }
        setStatusMsg('Foto sampul diperbarui.');
        router.refresh();
    };

    const uploadOgCover = async (file: File) => {
        setErrorMsg('');
        setStatusMsg('');
        setUploadingOgCover(true);
        try {
            const fd = new FormData();
            fd.append('og_cover', file);
            const res = await fetch(`/api/customer/invitations/${invitation.id}`, { method: 'PUT', body: fd });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'Gagal mengunggah cover tautan.');
                return;
            }
            if (data.ogCoverPath) {
                setOgCoverUrl(`/uploads/${data.ogCoverPath}`);
            }
            setStatusMsg('Cover tautan WhatsApp diperbarui.');
            router.refresh();
        } finally {
            setUploadingOgCover(false);
        }
    };

    const clearOgCover = async () => {
        setErrorMsg('');
        setStatusMsg('');
        setUploadingOgCover(true);
        try {
            const fd = new FormData();
            fd.append('clear_og_cover', '1');
            const res = await fetch(`/api/customer/invitations/${invitation.id}`, { method: 'PUT', body: fd });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'Gagal menghapus cover tautan.');
                return;
            }
            setOgCoverUrl('');
            setStatusMsg('Cover tautan dikembalikan ke foto sampul.');
            router.refresh();
        } finally {
            setUploadingOgCover(false);
        }
    };

    const uploadCoverVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setErrorMsg('');
        setStatusMsg('');
        setUploadingVideo(true);
        try {
            const fd = new FormData();
            fd.append('cover_video', file);
            const res = await fetch(`/api/customer/invitations/${invitation.id}`, { method: 'PUT', body: fd });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'Gagal mengunggah video sampul.');
                return;
            }
            if (data.coverVideoPath) {
                setCoverVideoUrl(`/uploads/${data.coverVideoPath}`);
            }
            setStatusMsg('Video sampul berhasil diperbarui.');
            router.refresh();
        } finally {
            setUploadingVideo(false);
        }
    };

    const uploadGallery = async (file: File) => {
        setErrorMsg('');
        setStatusMsg('');
        const compressed = await compressImageClient(file, { maxDimension: 1400, quality: 0.82 });
        const fd = new FormData();
        fd.append('kind', 'gallery');
        fd.append('photo', compressed);
        fd.append('caption', galleryCaption);
        const res = await fetch(`/api/customer/invitations/${invitation.id}/items`, { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) {
            setErrorMsg(data.error || 'Gagal menambah foto galeri.');
            return;
        }
        setGalleries((prev) => [...prev, { id: data.id, imageUrl: data.imagePath, caption: data.caption }]);
        setGalleryCaption('');
        setStatusMsg('Foto ditambahkan ke galeri.');
    };

    const uploadGalleryBatch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
        e.target.value = '';
        if (files.length === 0) return;
        setErrorMsg('');
        setStatusMsg('');
        setUploadingBatch(true);
        let successCount = 0;
        try {
            for (let i = 0; i < files.length; i++) {
                setUploadProgress({ done: i, total: files.length, phase: 'compress' });
                const compressed = await compressImageClient(files[i], { maxDimension: 1400, quality: 0.8 });
                setUploadProgress({ done: i, total: files.length, phase: 'upload' });
                const fd = new FormData();
                fd.append('kind', 'gallery');
                fd.append('photo', compressed);
                fd.append('caption', galleryCaption);
                const res = await fetch(`/api/customer/invitations/${invitation.id}/items`, { method: 'POST', body: fd });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'Sebagian foto gagal diunggah.');
                    break;
                }
                setGalleries((prev) => [...prev, { id: data.id, imageUrl: data.imagePath, caption: data.caption }]);
                successCount += 1;
                setUploadProgress({ done: i + 1, total: files.length, phase: 'upload' });
            }
            if (successCount > 0) {
                setGalleryCaption('');
                setStatusMsg(`${successCount} foto berhasil dikompresi ringan dan diunggah.`);
            }
        } finally {
            setUploadingBatch(false);
            setUploadProgress(null);
        }
    };

    const addEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setStatusMsg('');
        const res = await fetch(`/api/customer/invitations/${invitation.id}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kind: 'event', ...evForm }),
        });
        const data = await res.json();
        if (!res.ok) {
            setErrorMsg(data.error || 'Gagal menambah jadwal.');
            return;
        }
        setEvents((prev) => [...prev, { id: data.id, ...evForm, endTime: evForm.endTime || null, mapUrl: evForm.mapUrl || null }]);
        setEvForm({ name: '', eventDate: invitation.eventDate || '', startTime: '09:00', endTime: '12:00', venueName: '', venueAddress: '', mapUrl: '' });
        setStatusMsg('Jadwal acara ditambahkan.');
    };

    const addGift = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setStatusMsg('');
        const fd = new FormData();
        fd.append('kind', 'gift');
        fd.append('type', giftForm.type);
        fd.append('providerName', giftForm.providerName);
        fd.append('accountNumber', giftForm.accountNumber);
        fd.append('accountHolder', giftForm.accountHolder);
        const res = await fetch(`/api/customer/invitations/${invitation.id}/items`, { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) {
            setErrorMsg(data.error || 'Gagal menambah tanda kasih.');
            return;
        }
        setGifts((prev) => [...prev, { id: data.id, ...giftForm }]);
        setGiftForm({ type: 'bank', providerName: '', accountNumber: '', accountHolder: '' });
        setStatusMsg('Rekening/hadiah ditambahkan.');
    };

    const removeItem = async (kind: 'event' | 'gallery' | 'gift', itemId: number) => {
        await fetch(`/api/customer/invitations/${invitation.id}/items?kind=${kind}&itemId=${itemId}`, { method: 'DELETE' });
        if (kind === 'event') setEvents((p) => p.filter((x) => x.id !== itemId));
        if (kind === 'gallery') setGalleries((p) => p.filter((x) => x.id !== itemId));
        if (kind === 'gift') setGifts((p) => p.filter((x) => x.id !== itemId));
    };

    const activePhotoSec = photoSheetKey ? sections.find((s) => s.sectionKey === photoSheetKey) ?? null : null;
    const hostsSec = sections.find((s) => s.sectionKey === 'hosts') ?? null;
    const giftsSec = sections.find((s) => s.sectionKey === 'gifts') ?? null;

    const tabs: Array<{ id: EditorTab; label: string; icon: React.ReactNode }> = [
        { id: 'info', label: 'Info & Tema', icon: <Palette className="h-3.5 w-3.5" /> },
        { id: 'teks', label: 'Isi Teks', icon: <Type className="h-3.5 w-3.5" /> },
        { id: 'jadwal', label: `Jadwal (${events.length})`, icon: <Calendar className="h-3.5 w-3.5" /> },
        { id: 'foto', label: `Foto (${galleries.length})`, icon: <Camera className="h-3.5 w-3.5" /> },
        { id: 'hadiah', label: `Hadiah (${gifts.length})`, icon: <Gift className="h-3.5 w-3.5" /> },
    ];

    return (
        <div className="mx-auto w-full max-w-5xl space-y-4">
            <div className="ui-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 text-[11px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                            {STATUS_BADGE[invitation.status] || invitation.status}
                        </span>
                        <span className="text-xs text-cocoa-500 dark:text-zinc-400">
                            Tema: <strong className="text-cocoa-800 dark:text-zinc-200">{currentTheme?.name || '-'}</strong>
                        </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                        /{slug || invitation.slug}
                    </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link href={`/invitations/${invitation.id}/guests`} className="ui-btn ui-btn-secondary ui-btn-sm">
                        <Users className="h-3.5 w-3.5" />
                        <span>Tamu &amp; QR</span>
                    </Link>
                    {invitation.status !== 'active' && (
                        <Link href={`/orders/create/${invitation.id}`} className="ui-btn ui-btn-primary ui-btn-sm">
                            Aktifkan
                        </Link>
                    )}
                </div>
            </div>

            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => switchTab(tab.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                            activeTab === tab.id
                                ? 'bg-crimson-700 text-white shadow-sm'
                                : 'bg-white text-cocoa-700 ring-1 ring-cream-300 hover:bg-crimson-50 dark:bg-[#17171c] dark:text-zinc-300 dark:ring-zinc-800'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {tipsReady && !seenTabs[activeTab] && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-crimson-200/80 bg-crimson-50/90 px-4 py-3 text-xs text-crimson-900 dark:border-zinc-700 dark:bg-[#1d1d24] dark:text-zinc-200">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-crimson-700 dark:text-crimson-400" />
                        <p className="leading-relaxed">{TAB_TUTORS[activeTab]}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => markTabSeen(activeTab)}
                        className="shrink-0 rounded-full bg-crimson-700 px-3 py-1 text-[11px] font-medium text-white transition hover:bg-crimson-800"
                    >
                        Oke
                    </button>
                </div>
            )}

            {(statusMsg || errorMsg) && (
                <div
                    className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
                        errorMsg
                            ? 'bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-200'
                            : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                    }`}
                >
                    {errorMsg || statusMsg}
                </div>
            )}

            {activeTab === 'info' && (
                <div className="space-y-4">
                    <div className="ui-card space-y-4 p-4 sm:p-5">
                        <div>
                            <h2 className="text-sm font-semibold">Informasi Utama</h2>
                            <p className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">
                                Ubah judul acara, alamat tautan undangan, tanggal acara, dan desain tema.
                            </p>
                        </div>

                        <div className="grid gap-3.5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="ui-label">Judul Undangan</label>
                                <input
                                    value={title}
                                    onChange={(e) => {
                                        setTitle(e.target.value);
                                        updateSectionField('cover', 'heading', e.target.value);
                                    }}
                                    className="ui-input mt-1"
                                    placeholder="Misal: Singgih & Dewi"
                                />
                            </div>
                            <div>
                                <label className="ui-label">Alamat Tautan (Slug)</label>
                                <input value={slug} onChange={(e) => setSlug(e.target.value)} className="ui-input mt-1" placeholder="singgih-dewi" />
                            </div>
                            <div>
                                <label className="ui-label">Tanggal Acara Utama</label>
                                <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="ui-input mt-1" />
                            </div>
                        </div>

                        <div>
                            <label className="ui-label">Tema Undangan</label>
                            <select
                                value={themeId}
                                onChange={(e) => setThemeId(Number(e.target.value))}
                                className="ui-input ui-select mt-1"
                            >
                                {themes.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name}{typeof t.basePrice === 'number' ? ` (${formatRupiah(t.basePrice)})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="ui-card space-y-4 p-4 sm:p-5">
                        <div className="flex items-center gap-2">
                            <Music className="h-4 w-4 text-crimson-700 dark:text-crimson-400" />
                            <div>
                                <h2 className="text-sm font-semibold">Musik Latar</h2>
                                <p className="text-xs text-cocoa-500 dark:text-zinc-400">
                                    Pilih dari koleksi musik atau tempel tautan YouTube (hanya audio yang diputar).
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3.5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="ui-label">Koleksi Musik</label>
                                <select value={musicTrackId} onChange={(e) => setMusicTrackId(e.target.value)} className="ui-input ui-select mt-1">
                                    <option value="">Tanpa musik koleksi</option>
                                    {musicTracks.map((tr) => (
                                        <option key={tr.id} value={tr.id}>{tr.title} — {tr.artist}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="ui-label">Atau Tautan YouTube</label>
                                <input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="https://youtu.be/..." className="ui-input mt-1" />
                            </div>
                            <div>
                                <label className="ui-label">Mulai di Detik ke</label>
                                <input type="number" min={0} value={ytSeconds} onChange={(e) => setYtSeconds(e.target.value)} className="ui-input mt-1" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'teks' && (
                <div className="space-y-3">
                    <p className="text-xs text-cocoa-500 dark:text-zinc-400">
                        Ketuk salah satu bagian di bawah untuk mengubah tulisan atau menyembunyikan halaman yang tidak dipakai.
                    </p>

                    {sections.map((sec, idx) => {
                        const c = sec.contentJson || {};
                        const isOpen = expandedKey === sec.sectionKey;
                        const customCount = (c.bg_photos || '').split(',').map((u) => u.trim()).filter(Boolean).length;
                        const bgBadge = c.bg_mode === 'none' ? 'Polos' : c.bg_mode === 'custom' && customCount > 0 ? `${customCount} Foto` : 'Otomatis';

                        return (
                            <div key={sec.sectionKey} className={`ui-card overflow-hidden ${!sec.isEnabled ? 'opacity-70' : ''}`}>
                                <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5">
                                    <button
                                        type="button"
                                        onClick={() => setExpandedKey(isOpen ? '' : sec.sectionKey)}
                                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                                    >
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-[11px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                                            {idx + 1}
                                        </span>
                                        <span className="truncate text-sm font-semibold">{sec.title}</span>
                                        <ChevronDown className={`h-4 w-4 shrink-0 text-cocoa-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        {sec.sectionKey !== 'cover' && (
                                            <button
                                                type="button"
                                                onClick={() => setPhotoSheetKey(sec.sectionKey)}
                                                className="inline-flex items-center gap-1 rounded-full bg-cream-200 px-2.5 py-1 text-[11px] font-medium text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300"
                                            >
                                                <Layers className="h-3 w-3" />
                                                <span>{bgBadge}</span>
                                            </button>
                                        )}
                                        {sec.sectionKey !== 'cover' && (
                                            <button
                                                type="button"
                                                onClick={() => toggleSection(sec.sectionKey)}
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                                                    sec.isEnabled
                                                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                                }`}
                                            >
                                                {sec.isEnabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                                <span>{sec.isEnabled ? 'Tampil' : 'Sembunyi'}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {isOpen && (
                                    <div className="space-y-3 border-t border-cream-300 p-4 sm:p-5 dark:border-zinc-800">
                                        {sec.sectionKey === 'cover' && (
                                            <>
                                                <div>
                                                    <label className="ui-label">Judul Sampul</label>
                                                    <input
                                                        value={c.heading ?? title}
                                                        onChange={(e) => {
                                                            setTitle(e.target.value);
                                                            updateSectionField('cover', 'heading', e.target.value);
                                                        }}
                                                        className="ui-input mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Subjudul / Tanggal Singkat</label>
                                                    <input
                                                        value={c.subheading ?? ''}
                                                        onChange={(e) => updateSectionField('cover', 'subheading', e.target.value)}
                                                        placeholder="Misal: Minggu, 25 Desember 2026"
                                                        className="ui-input mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Kalimat Pembuka</label>
                                                    <textarea
                                                        rows={2}
                                                        value={c.body ?? ''}
                                                        onChange={(e) => updateSectionField('cover', 'body', e.target.value)}
                                                        className="ui-input ui-textarea mt-1"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {sec.sectionKey === 'quote' && (
                                            <>
                                                <div>
                                                    <label className="ui-label">Judul Kutipan (opsional)</label>
                                                    <input value={c.heading ?? ''} onChange={(e) => updateSectionField('quote', 'heading', e.target.value)} className="ui-input mt-1" />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Isi Kutipan / Ayat</label>
                                                    <textarea rows={3} value={c.body ?? ''} onChange={(e) => updateSectionField('quote', 'body', e.target.value)} className="ui-input ui-textarea mt-1" />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Sumber Kutipan</label>
                                                    <input value={c.subheading ?? ''} onChange={(e) => updateSectionField('quote', 'subheading', e.target.value)} placeholder="Misal: QS. Ar-Rum: 21" className="ui-input mt-1" />
                                                </div>
                                            </>
                                        )}

                                        {sec.sectionKey === 'hosts' && (
                                            <>
                                                <div>
                                                    <label className="ui-label">Kalimat Pengantar</label>
                                                    <textarea rows={2} value={c.body ?? ''} onChange={(e) => updateSectionField('hosts', 'body', e.target.value)} className="ui-input ui-textarea mt-1" />
                                                </div>
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div className="space-y-2 rounded-2xl border border-cream-300 p-3.5 dark:border-zinc-800">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-200 dark:bg-zinc-800">
                                                                {(c.primary_photo || allPhotoOptions[0]?.url) && (
                                                                    <img src={c.primary_photo || allPhotoOptions[0]?.url} alt="Foto 1" className="h-full w-full object-cover" />
                                                                )}
                                                            </div>
                                                            <button type="button" onClick={() => setHostPhotoPicker('primary_photo')} className="ui-btn ui-btn-secondary ui-btn-sm">
                                                                Pilih Foto 1
                                                            </button>
                                                        </div>
                                                        <input value={c.primary_name ?? ''} onChange={(e) => updateSectionField('hosts', 'primary_name', e.target.value)} placeholder="Nama Pertama" className="ui-input" />
                                                        <textarea rows={2} value={c.primary_detail ?? ''} onChange={(e) => updateSectionField('hosts', 'primary_detail', e.target.value)} placeholder="Putra/Putri dari..." className="ui-input ui-textarea" />
                                                    </div>

                                                    <div className="space-y-2 rounded-2xl border border-cream-300 p-3.5 dark:border-zinc-800">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-200 dark:bg-zinc-800">
                                                                {(c.secondary_photo || allPhotoOptions[1]?.url || allPhotoOptions[0]?.url) && (
                                                                    <img src={c.secondary_photo || allPhotoOptions[1]?.url || allPhotoOptions[0]?.url} alt="Foto 2" className="h-full w-full object-cover" />
                                                                )}
                                                            </div>
                                                            <button type="button" onClick={() => setHostPhotoPicker('secondary_photo')} className="ui-btn ui-btn-secondary ui-btn-sm">
                                                                Pilih Foto 2
                                                            </button>
                                                        </div>
                                                        <input value={c.secondary_name ?? ''} onChange={(e) => updateSectionField('hosts', 'secondary_name', e.target.value)} placeholder="Nama Kedua (jika ada)" className="ui-input" />
                                                        <textarea rows={2} value={c.secondary_detail ?? ''} onChange={(e) => updateSectionField('hosts', 'secondary_detail', e.target.value)} placeholder="Putra/Putri dari..." className="ui-input ui-textarea" />
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {sec.sectionKey === 'story' && (
                                            <>
                                                <div>
                                                    <label className="ui-label">Tahun / Subjudul</label>
                                                    <input value={c.subheading ?? ''} onChange={(e) => updateSectionField('story', 'subheading', e.target.value)} placeholder="Misal: 2021 - 2026" className="ui-input mt-1" />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Judul Cerita</label>
                                                    <input value={c.heading ?? ''} onChange={(e) => updateSectionField('story', 'heading', e.target.value)} className="ui-input mt-1" />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Isi Cerita</label>
                                                    <textarea rows={4} value={c.body ?? ''} onChange={(e) => updateSectionField('story', 'body', e.target.value)} className="ui-input ui-textarea mt-1" />
                                                </div>
                                            </>
                                        )}

                                        {(sec.sectionKey === 'events' || sec.sectionKey === 'gallery' || sec.sectionKey === 'rsvp' || sec.sectionKey === 'wishes') && (
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="ui-label">Judul Bagian</label>
                                                    <input value={c.heading ?? ''} onChange={(e) => updateSectionField(sec.sectionKey, 'heading', e.target.value)} className="ui-input mt-1" />
                                                </div>
                                                {sec.sectionKey === 'events' && (
                                                    <button type="button" onClick={() => setActiveTab('jadwal')} className="ui-btn ui-btn-secondary ui-btn-sm">
                                                        Kelola Daftar Jadwal &amp; Lokasi →
                                                    </button>
                                                )}
                                                {sec.sectionKey === 'gallery' && (
                                                    <button type="button" onClick={() => setActiveTab('foto')} className="ui-btn ui-btn-secondary ui-btn-sm">
                                                        Kelola Foto Galeri →
                                                    </button>
                                                )}
                                                {sec.sectionKey === 'rsvp' && (
                                                    <p className="text-xs text-cocoa-500 dark:text-zinc-400">
                                                        Tamu mengisi status kehadiran dan jumlah tamu, lalu otomatis mendapat kode QR check-in.
                                                    </p>
                                                )}
                                                {sec.sectionKey === 'wishes' && (
                                                    <p className="text-xs text-cocoa-500 dark:text-zinc-400">
                                                        Menampilkan ucapan &amp; doa dari tamu (1 penerima dapat mengirim 1 ucapan).
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {sec.sectionKey === 'gifts' && (
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="ui-label">Kalimat Pengantar Tanda Kasih</label>
                                                    <textarea rows={2} value={c.body ?? ''} onChange={(e) => updateSectionField('gifts', 'body', e.target.value)} className="ui-input ui-textarea mt-1" />
                                                </div>
                                                <button type="button" onClick={() => setActiveTab('hadiah')} className="ui-btn ui-btn-secondary ui-btn-sm">
                                                    Kelola Daftar Rekening &amp; Hadiah →
                                                </button>
                                            </div>
                                        )}

                                        {sec.sectionKey === 'closing' && (
                                            <>
                                                <div>
                                                    <label className="ui-label">Judul Penutup</label>
                                                    <input value={c.heading ?? ''} onChange={(e) => updateSectionField('closing', 'heading', e.target.value)} placeholder="Terima Kasih" className="ui-input mt-1" />
                                                </div>
                                                <div>
                                                    <label className="ui-label">Kalimat Penutup</label>
                                                    <textarea rows={3} value={c.body ?? ''} onChange={(e) => updateSectionField('closing', 'body', e.target.value)} className="ui-input ui-textarea mt-1" />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === 'jadwal' && (
                <div className="space-y-4">
                    <div className="ui-card divide-y divide-cream-300 overflow-hidden dark:divide-zinc-800">
                        <div className="px-4 py-3.5 sm:px-5">
                            <h2 className="text-sm font-semibold">Jadwal Acara ({events.length})</h2>
                        </div>
                        {events.length === 0 ? (
                            <div className="px-4 py-8 text-center text-xs text-cocoa-500 dark:text-zinc-400">
                                Belum ada jadwal sesi. Tambahkan jadwal akad, resepsi, atau acara utama di bawah.
                            </div>
                        ) : (
                            events.map((ev) => (
                                <div key={ev.id} className="flex items-start justify-between gap-3 px-4 py-3.5 text-xs sm:px-5">
                                    <div className="min-w-0 space-y-1">
                                        <div className="text-sm font-semibold">{ev.name}</div>
                                        <div className="tabular-nums text-cocoa-600 dark:text-zinc-300">
                                            {ev.eventDate} · {ev.startTime}{ev.endTime ? ` - ${ev.endTime}` : ''}
                                        </div>
                                        <div className="flex items-center gap-1 font-medium text-cocoa-800 dark:text-zinc-200">
                                            <MapPin className="h-3.5 w-3.5 shrink-0 text-crimson-700 dark:text-crimson-400" />
                                            <span>{ev.venueName}</span>
                                        </div>
                                        <div className="text-cocoa-500 dark:text-zinc-400">{ev.venueAddress}</div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => void removeItem('event', ev.id)}
                                        aria-label="Hapus jadwal"
                                        className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <form onSubmit={addEvent} className="ui-card space-y-3 p-4 sm:p-5">
                        <h3 className="text-sm font-semibold">Tambah Jadwal &amp; Lokasi Baru</h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <input value={evForm.name} onChange={(e) => setEvForm({ ...evForm, name: e.target.value })} required placeholder="Nama Sesi (mis. Akad Nikah)" className="ui-input" />
                            <input type="date" value={evForm.eventDate} onChange={(e) => setEvForm({ ...evForm, eventDate: e.target.value })} required className="ui-input" />
                            <div>
                                <label className="ui-label">Jam Mulai</label>
                                <input type="time" value={evForm.startTime} onChange={(e) => setEvForm({ ...evForm, startTime: e.target.value })} required className="ui-input mt-1" />
                            </div>
                            <div>
                                <label className="ui-label">Jam Selesai</label>
                                <input type="time" value={evForm.endTime} onChange={(e) => setEvForm({ ...evForm, endTime: e.target.value })} className="ui-input mt-1" />
                            </div>
                        </div>
                        <input value={evForm.venueName} onChange={(e) => setEvForm({ ...evForm, venueName: e.target.value })} required placeholder="Nama Tempat / Gedung" className="ui-input" />
                        <textarea value={evForm.venueAddress} onChange={(e) => setEvForm({ ...evForm, venueAddress: e.target.value })} required rows={2} placeholder="Alamat Lengkap" className="ui-input ui-textarea" />
                        <input value={evForm.mapUrl} onChange={(e) => setEvForm({ ...evForm, mapUrl: e.target.value })} placeholder="Link Google Maps (mis. https://maps.app.goo.gl/... atau @lat,lng)" className="ui-input" />
                        <button type="submit" className="ui-btn ui-btn-primary ui-btn-sm w-full sm:w-auto">
                            <Plus className="h-4 w-4" />
                            <span>Tambah Jadwal</span>
                        </button>
                    </form>
                </div>
            )}

            {activeTab === 'foto' && (
                <div className="space-y-4">
                    <div className="ui-card space-y-4 p-4 sm:p-5">
                        <h2 className="text-sm font-semibold">Sampul Utama &amp; Video Looping</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2.5 rounded-2xl border border-cream-300 p-3.5 dark:border-zinc-800">
                                <div className="text-xs font-medium">Foto Sampul</div>
                                <div className="flex items-center gap-3">
                                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-200 dark:bg-zinc-800">
                                        {coverUrl && <img src={coverUrl} alt="Sampul" className="h-full w-full object-cover" />}
                                    </div>
                                    <ImageCropperInput label="" defaultAspect="9:16" onCropped={uploadCover} buttonLabel="Crop & Ganti Foto" />
                                </div>
                            </div>

                            <div className="space-y-2.5 rounded-2xl border border-cream-300 p-3.5 dark:border-zinc-800">
                                <div className="flex items-center gap-1.5 text-xs font-medium">
                                    <Film className="h-3.5 w-3.5 text-crimson-700 dark:text-crimson-400" />
                                    <span>Video Sampul Looping (Opsional)</span>
                                </div>
                                <p className="text-[11px] text-cocoa-500 dark:text-zinc-400">
                                    {coverVideoUrl ? 'Video sampul sudah terpasang.' : 'Format MP4 maksimal 20 MB untuk latar bergerak di pembuka.'}
                                </p>
                                <label className="ui-btn ui-btn-secondary ui-btn-sm inline-flex cursor-pointer items-center gap-1.5">
                                    <Film className="h-3.5 w-3.5" />
                                    <span>{uploadingVideo ? 'Mengunggah...' : coverVideoUrl ? 'Ganti Video MP4' : 'Unggah Video MP4'}</span>
                                    <input type="file" accept="video/mp4,video/webm" onChange={uploadCoverVideo} disabled={uploadingVideo} className="hidden" />
                                </label>
                            </div>
                        </div>

                        <div className="space-y-3 rounded-2xl border border-cream-300 p-3.5 dark:border-zinc-800">
                            <div>
                                <div className="text-xs font-medium">Cover Link WhatsApp (Opsional)</div>
                                <p className="mt-1 text-[11px] text-cocoa-500 dark:text-zinc-400">
                                    Foto khusus saat tautan dibagikan di WhatsApp. Rasio crop 1.91:1. Kosongkan untuk memakai foto sampul.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-cream-200 dark:bg-zinc-800">
                                    {ogCoverUrl && <img src={ogCoverUrl} alt="Cover tautan" className="h-full w-full object-cover" />}
                                </div>
                                <ImageCropperInput
                                    label=""
                                    defaultAspect="1200:630"
                                    onCropped={uploadOgCover}
                                    buttonLabel={uploadingOgCover ? 'Mengunggah...' : ogCoverUrl ? 'Ganti Cover Tautan' : 'Pilih & Crop Cover'}
                                />
                                {ogCoverUrl && (
                                    <button type="button" onClick={clearOgCover} disabled={uploadingOgCover} className="ui-btn ui-btn-secondary ui-btn-sm">
                                        Hapus
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="ui-card space-y-4 p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-sm font-semibold">Galeri Foto ({galleries.length})</h2>
                                <p className="text-xs text-cocoa-500 dark:text-zinc-400">Semua foto otomatis dikompresi agar ringan dibuka di HP tamu.</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <label className={`ui-btn ui-btn-primary ui-btn-sm ${uploadingBatch ? 'pointer-events-none opacity-70' : 'cursor-pointer'}`}>
                                {uploadingBatch ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                                <span>{uploadingBatch ? 'Memproses...' : 'Unggah Banyak Foto'}</span>
                                <input type="file" accept="image/*" multiple onChange={uploadGalleryBatch} disabled={uploadingBatch} className="hidden" />
                            </label>
                            <ImageCropperInput label="" defaultAspect="4:5" onCropped={uploadGallery} buttonLabel="Crop & Tambah 1 Foto" />
                        </div>

                        {uploadingBatch && uploadProgress && (
                            <div className="space-y-2 rounded-2xl border border-crimson-200 bg-crimson-50/70 p-3.5 dark:border-zinc-700 dark:bg-zinc-900">
                                <div className="flex items-center justify-between gap-2 text-xs font-medium text-crimson-800 dark:text-zinc-200">
                                    <span className="flex items-center gap-2">
                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-crimson-700 dark:text-crimson-400" />
                                        <span>
                                            {uploadProgress.phase === 'compress'
                                                ? `Mengompresi foto ${Math.min(uploadProgress.done + 1, uploadProgress.total)} dari ${uploadProgress.total}...`
                                                : `Mengunggah foto ${Math.min(uploadProgress.done + 1, uploadProgress.total)} dari ${uploadProgress.total}...`}
                                        </span>
                                    </span>
                                    <span className="tabular-nums text-[11px] font-semibold">
                                        {uploadProgress.done}/{uploadProgress.total}
                                    </span>
                                </div>
                                <progress value={uploadProgress.done} max={uploadProgress.total} className="ui-progress" />
                            </div>
                        )}

                        {galleries.length > 0 && (
                            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                                {galleries.map((g, gIdx) => (
                                    <div key={g.id} className="relative overflow-hidden rounded-xl bg-cream-200 dark:bg-zinc-800">
                                        <img src={g.imageUrl} alt={g.caption || `Foto ${gIdx + 1}`} className="aspect-[4/5] w-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => void removeItem('gallery', g.id)}
                                            aria-label="Hapus foto"
                                            className="absolute top-1.5 right-1.5 rounded-full bg-black/75 p-1 text-white"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'hadiah' && (
                <div className="space-y-4">
                    <div className="ui-card space-y-3 p-4 sm:p-5">
                        <label className="ui-label">Kalimat Pengantar Tanda Kasih</label>
                        <textarea
                            rows={2}
                            value={giftsSec?.contentJson?.body ?? ''}
                            onChange={(e) => updateSectionField('gifts', 'body', e.target.value)}
                            placeholder="Doa restu Anda merupakan karunia terindah..."
                            className="ui-input ui-textarea"
                        />
                    </div>

                    <div className="ui-card divide-y divide-cream-300 overflow-hidden dark:divide-zinc-800">
                        <div className="px-4 py-3.5 sm:px-5">
                            <h2 className="text-sm font-semibold">Daftar Rekening &amp; Hadiah ({gifts.length})</h2>
                        </div>
                        {gifts.length === 0 ? (
                            <div className="px-4 py-8 text-center text-xs text-cocoa-500 dark:text-zinc-400">
                                Belum ada rekening atau alamat kado.
                            </div>
                        ) : (
                            gifts.map((g) => (
                                <div key={g.id} className="flex items-center justify-between gap-3 px-4 py-3.5 text-xs sm:px-5">
                                    <div className="min-w-0 space-y-0.5">
                                        <div className="text-sm font-semibold">{g.providerName}</div>
                                        <div className="tabular-nums text-cocoa-700 dark:text-zinc-300">{g.accountNumber}</div>
                                        <div className="text-cocoa-500 dark:text-zinc-400">a.n. {g.accountHolder}</div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => void removeItem('gift', g.id)}
                                        aria-label="Hapus tanda kasih"
                                        className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <form onSubmit={addGift} className="ui-card space-y-3 p-4 sm:p-5">
                        <h3 className="text-sm font-semibold">Tambah Rekening / Alamat Kado</h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <select value={giftForm.type} onChange={(e) => setGiftForm({ ...giftForm, type: e.target.value })} className="ui-input ui-select">
                                <option value="bank">Transfer Bank</option>
                                <option value="ewallet">E-Wallet</option>
                                <option value="qris">QRIS</option>
                                <option value="address">Alamat Kirim Kado</option>
                            </select>
                            <input value={giftForm.providerName} onChange={(e) => setGiftForm({ ...giftForm, providerName: e.target.value })} required placeholder="Bank BCA / GoPay / Rumah" className="ui-input" />
                            <input value={giftForm.accountNumber} onChange={(e) => setGiftForm({ ...giftForm, accountNumber: e.target.value })} required placeholder="Nomor Rekening atau Alamat" className="ui-input" />
                            <input value={giftForm.accountHolder} onChange={(e) => setGiftForm({ ...giftForm, accountHolder: e.target.value })} required placeholder="Atas Nama" className="ui-input" />
                        </div>
                        <button type="submit" className="ui-btn ui-btn-primary ui-btn-sm w-full sm:w-auto">
                            <Plus className="h-4 w-4" />
                            <span>Tambah Tanda Kasih</span>
                        </button>
                    </form>
                </div>
            )}

            <div className="safe-bottom-dock sticky bottom-3 z-20 mx-auto flex w-full max-w-md items-center gap-2 rounded-full bg-white/90 p-1.5 shadow-[0_12px_36px_-10px_rgba(24,24,27,0.24)] ring-1 ring-black/5 backdrop-blur-xl dark:bg-[#1a1a20]/90 dark:ring-white/10">
                <button type="button" onClick={saveAll} disabled={saving} className="ui-btn ui-btn-primary ui-btn-sm flex-1 rounded-full">
                    <Save className="h-4 w-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
                </button>
                <a href={`/preview/${invitation.id}`} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary ui-btn-sm shrink-0 rounded-full px-4">
                    <Eye className="h-4 w-4" />
                    <span>Pratinjau</span>
                </a>
            </div>

            {activePhotoSec && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onClick={() => setPhotoSheetKey(null)}>
                    <div
                        className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl dark:bg-[#1a1a20]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4 flex items-center justify-between border-b border-cream-300 pb-3 dark:border-zinc-800">
                            <div>
                                <div className="text-[11px] font-semibold text-crimson-700 dark:text-crimson-400">Latar Foto Halaman</div>
                                <h3 className="text-sm font-semibold">{activePhotoSec.title}</h3>
                            </div>
                            <button type="button" onClick={() => setPhotoSheetKey(null)} className="rounded-full bg-cream-200 p-1.5 dark:bg-zinc-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {(() => {
                            const mode = activePhotoSec.contentJson?.bg_mode || 'auto';
                            const transition = activePhotoSec.contentJson?.bg_transition || 'auto';
                            const selectedList = (activePhotoSec.contentJson?.bg_photos || '')
                                .split(',')
                                .map((u) => u.trim())
                                .filter(Boolean);

                            return (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {[
                                            { id: 'auto', label: 'Otomatis' },
                                            { id: 'custom', label: `Pilih (${selectedList.length})` },
                                            { id: 'none', label: 'Polos' },
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => updateSectionField(activePhotoSec.sectionKey, 'bg_mode', opt.id)}
                                                className={`rounded-xl py-2 text-xs font-medium transition ${
                                                    mode === opt.id
                                                        ? 'bg-crimson-700 text-white'
                                                        : 'bg-crimson-50 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>

                                    {mode !== 'none' && (
                                        <div>
                                            <label className="ui-label">Animasi Pergantian Foto</label>
                                            <select
                                                value={transition}
                                                onChange={(e) => updateSectionField(activePhotoSec.sectionKey, 'bg_transition', e.target.value)}
                                                className="ui-input ui-select mt-1.5"
                                            >
                                                {Object.entries(TRANSITION_LABELS).map(([k, label]) => (
                                                    <option key={k} value={k}>{label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {mode !== 'none' && (
                                        <div className="space-y-2">
                                            <div className="text-xs text-cocoa-500 dark:text-zinc-400">
                                                Ketuk foto untuk dipilih di halaman ini (bisa pilih lebih dari 1 untuk slideshow):
                                            </div>
                                            {allPhotoOptions.length === 0 ? (
                                                <div className="rounded-xl bg-crimson-50 p-3 text-xs text-cocoa-600 dark:bg-zinc-900 dark:text-zinc-400">
                                                    Belum ada foto. Unggah foto dulu di tab Foto.
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-3 gap-2">
                                                    {allPhotoOptions.map((photo) => {
                                                        const pickedIdx = selectedList.indexOf(photo.url);
                                                        const isPicked = mode === 'custom' && pickedIdx >= 0;
                                                        return (
                                                            <button
                                                                key={photo.url}
                                                                type="button"
                                                                onClick={() => toggleSlidePhoto(activePhotoSec.sectionKey, photo.url)}
                                                                className={`relative aspect-[4/5] overflow-hidden rounded-xl border-2 transition ${
                                                                    isPicked ? 'border-crimson-700 ring-2 ring-crimson-500/40' : 'border-transparent opacity-85'
                                                                }`}
                                                            >
                                                                <img src={photo.url} alt={photo.label} className="h-full w-full object-cover" />
                                                                {isPicked && (
                                                                    <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-crimson-700 text-[10px] font-bold text-white">
                                                                        {pickedIdx + 1}
                                                                    </span>
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <button type="button" onClick={() => setPhotoSheetKey(null)} className="ui-btn ui-btn-primary ui-btn-sm w-full">
                                        <Check className="h-4 w-4" />
                                        <span>Selesai</span>
                                    </button>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            )}

            {hostPhotoPicker && hostsSec && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onClick={() => setHostPhotoPicker(null)}>
                    <div className="max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl dark:bg-[#1a1a20]" onClick={(e) => e.stopPropagation()}>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold">Pilih {hostPhotoPicker === 'primary_photo' ? 'Foto Pertama' : 'Foto Kedua'}</h3>
                            <button type="button" onClick={() => setHostPhotoPicker(null)} className="rounded-full bg-cream-200 p-1.5 dark:bg-zinc-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        {allPhotoOptions.length === 0 ? (
                            <p className="text-xs text-cocoa-500 dark:text-zinc-400">Belum ada foto di galeri atau sampul. Unggah foto dulu lewat tab Foto.</p>
                        ) : (
                            <div className="grid grid-cols-3 gap-2">
                                {allPhotoOptions.map((photo) => {
                                    const selected = hostsSec.contentJson?.[hostPhotoPicker] === photo.url;
                                    return (
                                        <button
                                            key={photo.url}
                                            type="button"
                                            onClick={() => {
                                                updateSectionField('hosts', hostPhotoPicker, photo.url);
                                                setHostPhotoPicker(null);
                                            }}
                                            className={`relative aspect-[3/4] overflow-hidden rounded-xl border-2 ${
                                                selected ? 'border-crimson-700' : 'border-transparent'
                                            }`}
                                        >
                                            <img src={photo.url} alt={photo.label} className="h-full w-full object-cover" />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
