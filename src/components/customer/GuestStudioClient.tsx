'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { WA_TEMPLATE_PRESETS, buildGuestWhatsappUrl, renderWaMessage } from '@/lib/wa-template';

interface GuestRow {
    id: number;
    name: string;
    phone: string | null;
    quota: number;
    rsvpStatus: string;
    attendingCount: number;
    rsvpSession: string | null;
    rsvpNote: string | null;
    checkinToken: string;
    checkedInTime: string | null;
    waSentLabel: string | null;
    shareUrl: string;
    whatsappUrl: string;
}

interface WishRow {
    id: number;
    senderName: string;
    message: string;
    isApproved: boolean;
}

interface ScanResult {
    status: 'ok' | 'duplicate' | 'error';
    message: string;
    guest?: { name: string; pax: number; time: string };
}

export function GuestStudioClient({
    invitationId,
    eventTitle,
    eventDateLabel,
    defaultWaTemplate,
    canCheckIn,
    summary,
    guests,
    wishes,
}: {
    invitationId: number;
    eventTitle: string;
    eventDateLabel: string;
    defaultWaTemplate: string;
    canCheckIn: boolean;
    summary: { total: number; attending: number; declined: number; checkedIn: number; totalPax: number };
    guests: GuestRow[];
    wishes: WishRow[];
}) {
    const router = useRouter();
    const waStorageKey = `ceritahari_wa_tpl_${invitationId}`;
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [waTemplate, setWaTemplate] = useState(defaultWaTemplate || WA_TEMPLATE_PRESETS[0].body);
    const [waFilter, setWaFilter] = useState<'all' | 'unsent' | 'sent' | 'attending'>('all');
    const [sentLabels, setSentLabels] = useState<Record<number, string | null>>({});
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [quotaText, setQuotaText] = useState('2');
    const [error, setError] = useState('');

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(waStorageKey);
            if (saved && saved.trim() !== '') {
                setWaTemplate(saved);
            }
        } catch {
            return;
        }
    }, [waStorageKey]);

    const updateWaTemplate = (next: string) => {
        setWaTemplate(next);
        try {
            window.localStorage.setItem(waStorageKey, next);
        } catch {
            return;
        }
    };

    const getGuestSentLabel = (g: GuestRow): string | null =>
        g.id in sentLabels ? sentLabels[g.id] : g.waSentLabel;

    const markGuestWaSent = async (guestId: number, waSent: boolean) => {
        const res = await fetch(`/api/customer/invitations/${invitationId}/guests`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ guestId, waSent }),
        });
        if (!res.ok) {
            return;
        }
        const nowLabel = new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(new Date());
        setSentLabels((prev) => ({ ...prev, [guestId]: waSent ? nowLabel : null }));
    };

    const buildMessageForGuest = (g: GuestRow) =>
        renderWaMessage(waTemplate, {
            guestName: g.name,
            eventTitle,
            eventDateLabel,
            invitationUrl: g.shareUrl,
        });

    const filteredGuests = guests.filter((g) => {
        const sent = Boolean(getGuestSentLabel(g));
        if (waFilter === 'unsent') return !sent;
        if (waFilter === 'sent') return sent;
        if (waFilter === 'attending') return g.rsvpStatus === 'attending';
        return true;
    });

    const sentCount = guests.filter((g) => Boolean(getGuestSentLabel(g))).length;
    const unsentCount = Math.max(0, guests.length - sentCount);

    const [scannerOpen, setScannerOpen] = useState(false);
    const [phase, setPhase] = useState<'idle' | 'starting' | 'scanning' | 'denied'>('idle');
    const [camErr, setCamErr] = useState('');
    const [manualCode, setManualCode] = useState('');
    const [result, setResult] = useState<ScanResult | null>(null);
    const [checkedInCount, setCheckedInCount] = useState(summary.checkedIn);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const rafRef = useRef<number | null>(null);
    const lockRef = useRef(false);
    const dismissRef = useRef<number | null>(null);

    const beep = (ok: boolean) => {
        try {
            const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const audio = new Ctx();
            const osc = audio.createOscillator();
            const gain = audio.createGain();
            osc.type = 'sine';
            osc.frequency.value = ok ? 880 : 240;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(audio.destination);
            osc.start();
            osc.stop(audio.currentTime + (ok ? 0.16 : 0.3));
        } catch {
            return;
        }
        if (navigator.vibrate) {
            navigator.vibrate(ok ? 60 : [80, 60, 80]);
        }
    };

    const dismissResult = () => {
        setResult(null);
        lockRef.current = false;
        if (dismissRef.current !== null) {
            window.clearTimeout(dismissRef.current);
            dismissRef.current = null;
        }
    };

    const submitCheckin = async (token: string) => {
        if (lockRef.current) return;
        lockRef.current = true;
        try {
            const res = await fetch(`/api/customer/invitations/${invitationId}/checkin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ checkin_token: token }),
            });
            const data = await res.json();
            setResult(data);
            if (typeof data.checked_in === 'number') {
                setCheckedInCount(data.checked_in);
            }
            beep(data.status === 'ok');
            router.refresh();
            dismissRef.current = window.setTimeout(dismissResult, data.status === 'ok' ? 4200 : 3000);
        } catch {
            setResult({ status: 'error', message: 'Koneksi bermasalah. Coba pindai lagi.' });
            beep(false);
            dismissRef.current = window.setTimeout(dismissResult, 3000);
        }
    };

    const stopScanner = () => {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        document.documentElement.classList.remove('scanner-lock');
        setScannerOpen(false);
        setPhase('idle');
        if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        if (dismissRef.current !== null) {
            window.clearTimeout(dismissRef.current);
            dismissRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setResult(null);
        lockRef.current = false;
    };

    const startScanner = async () => {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        document.documentElement.classList.add('scanner-lock');
        setScannerOpen(true);
        setPhase('starting');
        setResult(null);
        setCamErr('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setPhase('scanning');
            let frame = 0;
            const loop = () => {
                const video = videoRef.current;
                const canvas = canvasRef.current;
                if (video && canvas && video.readyState >= 2 && !lockRef.current) {
                    frame += 1;
                    if (frame % 3 === 0) {
                        const w = 480;
                        const h = Math.round((video.videoHeight / video.videoWidth) * w) || 360;
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext('2d', { willReadFrequently: true });
                        if (ctx) {
                            ctx.drawImage(video, 0, 0, w, h);
                            const img = ctx.getImageData(0, 0, w, h);
                            const decoded = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
                            if (decoded?.data) {
                                submitCheckin(decoded.data.trim());
                            }
                        }
                    }
                }
                rafRef.current = window.requestAnimationFrame(loop);
            };
            rafRef.current = window.requestAnimationFrame(loop);
        } catch {
            setPhase('denied');
            setCamErr('Kamera tidak bisa dibuka. Izinkan akses kamera di browser, atau ketik kode tamu di bawah.');
        }
    };

    useEffect(() => {
        return () => {
            document.documentElement.classList.remove('scanner-lock');
            if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
            if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
        };
    }, []);

    const addGuest = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const parsedQuota = parseInt(quotaText, 10);
        if (!Number.isFinite(parsedQuota) || parsedQuota < 1 || parsedQuota > 20) {
            setError('Jumlah kuota tamu harus antara 1 sampai 20 orang.');
            return;
        }
        const res = await fetch(`/api/customer/invitations/${invitationId}/guests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, quota: parsedQuota }),
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error || 'Gagal menambah tamu.');
            return;
        }
        setName('');
        setPhone('');
        setQuotaText('2');
        router.refresh();
    };

    const deleteGuest = async (guestId: number) => {
        await fetch(`/api/customer/invitations/${invitationId}/guests?kind=guest&itemId=${guestId}`, { method: 'DELETE' });
        router.refresh();
    };

    const toggleWish = async (wishId: number) => {
        await fetch(`/api/customer/invitations/${invitationId}/guests`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wishId }),
        });
        router.refresh();
    };

    const deleteWish = async (wishId: number) => {
        await fetch(`/api/customer/invitations/${invitationId}/guests?kind=wish&itemId=${wishId}`, { method: 'DELETE' });
        router.refresh();
    };

    const copyShareText = async (g: GuestRow) => {
        const text = buildMessageForGuest(g);
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(g.id);
            window.setTimeout(() => setCopiedId((cur) => (cur === g.id ? null : cur)), 2000);
        } catch {
            return;
        }
    };

    return (
        <div className="min-w-0">
            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="ui-card p-4">
                    <div className="text-xs text-cocoa-500 dark:text-zinc-400">Total Tamu</div>
                    <div className="mt-1 text-2xl font-semibold tabular-nums">{summary.total}</div>
                </div>
                <div className="ui-card p-4">
                    <div className="text-xs text-cocoa-500 dark:text-zinc-400">Konfirmasi Hadir</div>
                    <div className="mt-1 text-2xl font-semibold tabular-nums">
                        {summary.attending} <span className="text-xs font-normal text-cocoa-400">({summary.totalPax} orang)</span>
                    </div>
                </div>
                <div className="ui-card p-4">
                    <div className="text-xs text-cocoa-500 dark:text-zinc-400">Tidak Hadir</div>
                    <div className="mt-1 text-2xl font-semibold tabular-nums">{summary.declined}</div>
                </div>
                <div className="ui-card p-4">
                    <div className="text-xs text-cocoa-500 dark:text-zinc-400">Sudah Check-in</div>
                    <div className="mt-1 text-2xl font-semibold text-crimson-700 tabular-nums dark:text-crimson-400">{checkedInCount}</div>
                </div>
            </div>

            {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800">{error}</div>}

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="min-w-0 space-y-6 lg:col-span-8">
                    <div className="ui-card space-y-3 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-sm font-semibold">Template Pesan WhatsApp</h2>
                                <p className="text-[11px] text-cocoa-500 dark:text-zinc-400">
                                    Atur sekali saja, otomatis terisi nama &amp; link unik tiap tamu.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {WA_TEMPLATE_PRESETS.map((preset) => (
                                    <button
                                        key={preset.id}
                                        type="button"
                                        onClick={() => updateWaTemplate(preset.body)}
                                        className="cursor-pointer rounded-full bg-crimson-50 px-2.5 py-1 text-[11px] font-medium text-crimson-700 transition hover:bg-crimson-100 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <textarea
                            rows={4}
                            value={waTemplate}
                            onChange={(e) => updateWaTemplate(e.target.value)}
                            className="ui-input w-full text-xs leading-relaxed"
                        />
                        <div className="flex flex-wrap gap-1.5 text-[10px] text-cocoa-500 dark:text-zinc-400">
                            {['{nama_tamu}', '{judul_acara}', '{tanggal_acara}', '{link_undangan}'].map((tag) => (
                                <span key={tag} className="rounded-md bg-cream-200/80 px-2 py-0.5 font-mono dark:bg-zinc-800">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="ui-card overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-300 px-5 py-4 dark:border-zinc-800">
                            <h2 className="text-sm font-semibold">Daftar Tamu ({filteredGuests.length})</h2>
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                                <Link href={`/invitations/${invitationId}/guests/rekap`} className="font-medium text-crimson-700 underline dark:text-crimson-400">
                                    Rekap &amp; PDF
                                </Link>
                                <a href={`/api/customer/invitations/${invitationId}/guests?export=csv`} className="font-medium text-crimson-700 underline dark:text-crimson-400">
                                    Unduh CSV
                                </a>
                                <Link href={`/invitations/${invitationId}/edit`} className="underline">
                                    Kembali ke Editor
                                </Link>
                            </div>
                        </div>

                        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-cream-300 px-4 py-2.5 dark:border-zinc-800">
                            {[
                                { id: 'all' as const, label: `Semua (${guests.length})` },
                                { id: 'unsent' as const, label: `Belum Dikirim (${unsentCount})` },
                                { id: 'sent' as const, label: `Terkirim (${sentCount})` },
                                { id: 'attending' as const, label: `Hadir H-1 (${summary.attending})` },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setWaFilter(tab.id)}
                                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition ${
                                        waFilter === tab.id
                                            ? 'bg-crimson-700 text-white'
                                            : 'bg-cream-200/70 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="divide-y divide-cream-300 md:hidden dark:divide-zinc-800">
                            {filteredGuests.length === 0 ? (
                                <div className="px-5 py-8 text-center text-sm text-cocoa-500">Tidak ada tamu pada filter ini.</div>
                            ) : (
                                filteredGuests.map((g) => {
                                    const sentLabel = getGuestSentLabel(g);
                                    const waUrl = buildGuestWhatsappUrl(g.phone, buildMessageForGuest(g));
                                    return (
                                    <div key={g.id} className="space-y-3 p-4 text-sm">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="truncate font-semibold">{g.name}</div>
                                                <div className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">
                                                    Kuota {g.quota} orang • Kode {g.checkinToken}
                                                </div>
                                            </div>
                                            <span className="shrink-0 rounded-full bg-crimson-50 px-2.5 py-0.5 text-[11px] font-medium text-crimson-700 dark:bg-zinc-800 dark:text-zinc-200">
                                                {g.rsvpStatus === 'attending' ? `Hadir (${g.attendingCount})` : g.rsvpStatus === 'declined' ? 'Berhalangan' : 'Menunggu'}
                                            </span>
                                        </div>
                                        {(g.rsvpSession || g.checkedInTime || sentLabel) && (
                                            <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-cocoa-500 dark:text-zinc-400">
                                                {sentLabel && (
                                                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                        Terkirim · {sentLabel}
                                                    </span>
                                                )}
                                                {g.rsvpSession && <span>Sesi: {g.rsvpSession}</span>}
                                                {g.checkedInTime && <span className="text-emerald-700 dark:text-emerald-400">Check-in {g.checkedInTime}</span>}
                                            </div>
                                        )}
                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                            <button type="button" onClick={() => copyShareText(g)} className="cursor-pointer rounded-lg bg-cream-200 px-2.5 py-1.5 font-medium text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-200">
                                                {copiedId === g.id ? 'Tersalin' : 'Salin Pesan'}
                                            </button>
                                            <a
                                                href={waUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={() => {
                                                    void markGuestWaSent(g.id, true);
                                                }}
                                                className="rounded-lg bg-crimson-700 px-2.5 py-1.5 font-medium text-white"
                                            >
                                                {sentLabel ? 'Kirim Ulang WA' : 'Kirim WA'}
                                            </a>
                                            {sentLabel && (
                                                <button type="button" onClick={() => markGuestWaSent(g.id, false)} className="cursor-pointer px-1.5 py-1.5 text-cocoa-500 hover:underline dark:text-zinc-400">
                                                    Reset
                                                </button>
                                            )}
                                            <button type="button" onClick={() => deleteGuest(g.id)} className="ml-auto cursor-pointer px-1.5 py-1.5 text-red-600 hover:underline">
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                    );
                                })
                            )}
                        </div>

                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-cream-300 bg-cream-200/60 text-xs font-medium text-cocoa-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                                    <tr>
                                        <th className="px-4 py-3">Tamu</th>
                                        <th className="px-4 py-3">RSVP</th>
                                        <th className="px-4 py-3">Status WA</th>
                                        <th className="px-4 py-3 text-right">Bagikan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cream-300 dark:divide-zinc-800">
                                    {filteredGuests.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-4 py-8 text-center text-sm text-cocoa-500">
                                                Tidak ada tamu pada filter ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredGuests.map((g) => {
                                            const sentLabel = getGuestSentLabel(g);
                                            const waUrl = buildGuestWhatsappUrl(g.phone, buildMessageForGuest(g));
                                            return (
                                            <tr key={g.id}>
                                                <td className="px-4 py-3">
                                                    <div className="font-medium">{g.name}</div>
                                                    <div className="text-xs text-cocoa-500 dark:text-zinc-400">
                                                        Kuota {g.quota} • {g.checkinToken}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 font-medium text-crimson-700 dark:bg-zinc-800 dark:text-zinc-200">
                                                        {g.rsvpStatus === 'attending' ? `Hadir (${g.attendingCount})` : g.rsvpStatus === 'declined' ? 'Berhalangan' : 'Menunggu'}
                                                    </span>
                                                    {g.checkedInTime && <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">Check-in {g.checkedInTime}</div>}
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    {sentLabel ? (
                                                        <div className="space-y-0.5">
                                                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                                Terkirim
                                                            </span>
                                                            <div className="text-[10px] text-cocoa-500 dark:text-zinc-400">{sentLabel}</div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-cocoa-400 dark:text-zinc-500">Belum dikirim</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right text-xs">
                                                    <div className="flex justify-end gap-2">
                                                        <button type="button" onClick={() => copyShareText(g)} className="cursor-pointer rounded-lg bg-cream-200 px-2.5 py-1.5 font-medium text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-200">
                                                            {copiedId === g.id ? 'Tersalin' : 'Salin'}
                                                        </button>
                                                        <a
                                                            href={waUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            onClick={() => {
                                                                void markGuestWaSent(g.id, true);
                                                            }}
                                                            className="rounded-lg bg-crimson-700 px-2.5 py-1.5 font-medium text-white"
                                                        >
                                                            {sentLabel ? 'Kirim Ulang' : 'Kirim WA'}
                                                        </a>
                                                        {sentLabel && (
                                                            <button type="button" onClick={() => markGuestWaSent(g.id, false)} className="cursor-pointer px-1 py-1.5 text-cocoa-500 hover:underline dark:text-zinc-400">
                                                                Reset
                                                            </button>
                                                        )}
                                                        <button type="button" onClick={() => deleteGuest(g.id)} className="cursor-pointer px-1.5 py-1.5 text-red-600 hover:underline">
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="ui-card overflow-hidden">
                        <div className="border-b border-cream-300 px-5 py-4 dark:border-zinc-800">
                            <h2 className="text-sm font-semibold">Buku Ucapan ({wishes.length})</h2>
                        </div>
                        <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                            {wishes.length === 0 ? (
                                <div className="px-5 py-8 text-center text-sm text-cocoa-500">Belum ada ucapan masuk.</div>
                            ) : (
                                wishes.map((w) => (
                                    <div key={w.id} className="flex items-start justify-between gap-4 px-5 py-4 text-sm">
                                        <div className="min-w-0">
                                            <div className="font-medium">{w.senderName}</div>
                                            <p className="mt-1 text-xs text-cocoa-600 dark:text-zinc-400">{w.message}</p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-3 text-xs">
                                            <button type="button" onClick={() => toggleWish(w.id)} className="underline">
                                                {w.isApproved ? 'Sembunyikan' : 'Tampilkan'}
                                            </button>
                                            <button type="button" onClick={() => deleteWish(w.id)} className="text-red-600 hover:underline">
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="min-w-0 space-y-6 lg:col-span-4">
                    <form onSubmit={addGuest} className="ui-card space-y-3 p-5">
                        <h2 className="text-sm font-semibold">Tambah Tamu</h2>
                        <div>
                            <label className="ui-label">Nama Tamu</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Misal: Budi Santoso" className="ui-input mt-1" />
                        </div>
                        <div>
                            <label className="ui-label">Nomor WhatsApp (opsional)</label>
                            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08..." inputMode="tel" className="ui-input mt-1" />
                        </div>
                        <div>
                            <label className="ui-label">Kuota Tamu (1-20 orang)</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={quotaText}
                                onChange={(e) => setQuotaText(e.target.value.replace(/[^0-9]/g, '').slice(0, 2))}
                                required
                                placeholder="2"
                                className="ui-input mt-1 tabular-nums"
                            />
                        </div>
                        <button type="submit" className="ui-btn ui-btn-primary ui-btn-sm w-full">Tambah</button>
                    </form>

                    <div className="ui-card space-y-3 p-5">
                        <h2 className="text-sm font-semibold">Check-in di Lokasi</h2>
                        {canCheckIn ? (
                            <>
                                <p className="text-xs leading-relaxed text-cocoa-500 dark:text-zinc-400">
                                    Pindai kode QR di HP tamu lewat kamera. Setiap tamu mendapat QR berlogo pita di tautan undangannya.
                                </p>
                                <button type="button" onClick={startScanner} className="ui-btn ui-btn-primary ui-btn-sm w-full">
                                    Buka Pemindai QR
                                </button>
                            </>
                        ) : (
                            <p className="text-xs leading-relaxed text-cocoa-500 dark:text-zinc-400">
                                Pemindai QR check-in tamu belum diaktifkan pada undangan ini.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {scannerOpen && (
                <div className="fixed inset-0 z-[70] flex min-h-dvh w-full flex-col overflow-hidden bg-black text-white">
                    <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full object-cover" />
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="absolute inset-0 bg-black/45" />

                    <div className="safe-pt-header relative z-10 flex items-center justify-between px-4">
                        <button type="button" onClick={stopScanner} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-sm font-medium backdrop-blur-sm">
                            Tutup
                        </button>
                        <div className="rounded-full bg-white/15 px-4 py-2 text-sm font-medium tabular-nums backdrop-blur-sm">
                            {checkedInCount} dari {summary.total} tamu hadir
                        </div>
                    </div>

                    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-6">
                        <div className="scan-frame">
                            <span /><span /><span /><span />
                            {phase === 'scanning' && <div className="scan-line" />}
                        </div>
                        <p className="max-w-xs text-center text-sm text-white/90">
                            {phase === 'denied' ? camErr : phase === 'starting' ? 'Menyalakan kamera...' : 'Arahkan kamera ke kode QR tamu'}
                        </p>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (manualCode.trim()) {
                                const code = manualCode.trim();
                                setManualCode('');
                                submitCheckin(code);
                            }
                        }}
                        className="safe-pb-composer relative z-10 flex gap-2 px-4"
                    >
                        <input
                            value={manualCode}
                            onChange={(e) => setManualCode(e.target.value)}
                            placeholder="Atau ketik kode tamu"
                            className="min-w-0 flex-1 rounded-full border-0 bg-white/15 px-4 py-3 text-base uppercase text-white placeholder:normal-case placeholder:text-white/60 backdrop-blur-sm focus:outline-none"
                        />
                        <button type="submit" className="shrink-0 rounded-full bg-white px-5 py-3 text-sm font-semibold text-crimson-800">
                            Catat
                        </button>
                    </form>

                    {result && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden px-6">
                            <div className={`absolute inset-0 ${result.status === 'ok' ? 'bg-crimson-800' : result.status === 'duplicate' ? 'bg-amber-700' : 'bg-zinc-800'}`} />
                            {result.status === 'ok' && (
                                <div className="absolute inset-0">
                                    {Array.from({ length: 10 }).map((_, i) => (
                                        <span key={i} className="scan-confetti" />
                                    ))}
                                </div>
                            )}
                            <div className="relative w-full max-w-sm text-center">
                                {result.status === 'ok' && (
                                    <div className="absolute inset-x-0 top-8 h-40">
                                        <span className="scan-ring" /><span className="scan-ring" /><span className="scan-ring" />
                                    </div>
                                )}
                                <div className="scan-result-card relative rounded-3xl bg-white px-6 py-8 text-cocoa-900 shadow-2xl">
                                    {result.status === 'ok' && result.guest && (
                                        <>
                                            <div className="text-xs font-medium text-crimson-700">Selamat datang</div>
                                            <div className="mt-1 text-2xl font-semibold leading-tight">{result.guest.name}</div>
                                            <div className="mt-2 text-xs text-cocoa-500">
                                                Kuota {result.guest.pax} orang
                                            </div>
                                            <p className="mt-4 text-sm leading-relaxed text-cocoa-600">
                                                Terima kasih sudah hadir. Silakan menikmati acara.
                                            </p>
                                        </>
                                    )}
                                    {result.status === 'duplicate' && result.guest && (
                                        <>
                                            <div className="text-xs font-medium text-amber-700">Sudah tercatat</div>
                                            <div className="mt-1 text-2xl font-semibold leading-tight">{result.guest.name}</div>
                                            <p className="mt-3 text-sm text-cocoa-600">Tamu ini sudah check-in pukul {result.guest.time}.</p>
                                        </>
                                    )}
                                    {result.status === 'error' && (
                                        <>
                                            <div className="text-lg font-semibold">Kode tidak dikenali</div>
                                            <p className="mt-2 text-sm text-cocoa-600">{result.message}</p>
                                        </>
                                    )}
                                </div>
                                <button type="button" onClick={dismissResult} className="mt-5 rounded-full bg-white/20 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-sm">
                                    Pindai Berikutnya
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
