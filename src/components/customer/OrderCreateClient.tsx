'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatRupiah } from '@/lib/format';

interface OrderCreateClientProps {
    invitationId: number;
    invitationTitle: string;
    initialIncludePhoto?: boolean;
    initialIncludeVideo?: boolean;
    initialIncludeServiceBuild?: boolean;
    serviceBuild: { enabled: boolean; fee: number; label: string };
    theme: {
        name: string;
        basePrice: number;
        strikePrice: number | null;
        photoPrice: number;
        videoPrice: number;
        previewUrl: string | null;
    };
}

export function OrderCreateClient({
    invitationId,
    invitationTitle,
    initialIncludePhoto = true,
    initialIncludeVideo = false,
    initialIncludeServiceBuild = false,
    serviceBuild,
    theme,
}: OrderCreateClientProps) {
    const router = useRouter();
    const [includePhoto, setIncludePhoto] = useState(initialIncludePhoto);
    const [includeVideo, setIncludeVideo] = useState(initialIncludeVideo);
    const [includeServiceBuild, setIncludeServiceBuild] = useState(initialIncludeServiceBuild);
    const [promoCode, setPromoCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [promoNote, setPromoNote] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const hasStrike = !!theme.strikePrice && theme.strikePrice > theme.basePrice;
    const serviceAmount = serviceBuild.enabled && includeServiceBuild ? serviceBuild.fee : 0;
    const baseAmount = theme.basePrice + (includePhoto ? theme.photoPrice : 0) + (includeVideo ? theme.videoPrice : 0) + serviceAmount;
    const total = Math.max(0, baseAmount - discount);

    const resetPromo = () => {
        setDiscount(0);
        setPromoNote('');
    };

    const checkPromo = async () => {
        setError('');
        resetPromo();
        if (!promoCode.trim()) return;
        const res = await fetch('/api/customer/orders/preview-promo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                invitationId,
                includePhoto,
                includeVideo,
                includeServiceBuild,
                code: promoCode.trim(),
            }),
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error || 'Kode promo tidak berlaku.');
            return;
        }
        setDiscount(data.discountAmount);
        setPromoNote(`Promo ${data.code} aktif: potongan ${formatRupiah(data.discountAmount)}`);
    };

    const submitOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            const res = await fetch('/api/customer/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    invitationId,
                    includePhoto,
                    includeVideo,
                    includeServiceBuild,
                    promoCode: promoCode.trim() || null,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Gagal membuat pesanan.');
                return;
            }
            router.push(`/orders/${data.id}`);
        } finally {
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submitOrder} className="max-w-3xl space-y-6 pb-28">
            <div className="ui-card flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-4">
                    {theme.previewUrl && (
                        <img src={theme.previewUrl} alt={theme.name} className="h-16 w-14 shrink-0 rounded-xl object-cover shadow-sm" />
                    )}
                    <div>
                        <div className="text-xs text-cocoa-500 dark:text-zinc-400">Aktivasi Undangan</div>
                        <div className="mt-0.5 text-lg font-semibold">{invitationTitle}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-medium text-cocoa-700 dark:text-zinc-300">Tema {theme.name}</span>
                            {hasStrike && (
                                <span className="text-cocoa-400 line-through tabular-nums">{formatRupiah(theme.strikePrice!)}</span>
                            )}
                            <span className="font-semibold text-crimson-700 tabular-nums dark:text-crimson-300">{formatRupiah(theme.basePrice)}</span>
                        </div>
                    </div>
                </div>
                <Link href={`/invitations/${invitationId}/edit`} className="text-xs font-medium text-crimson-700 underline dark:text-crimson-400">
                    Ubah Tema di Editor
                </Link>
            </div>

            {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800">{error}</div>}

            <div className="ui-card space-y-3.5 p-5">
                <div>
                    <p className="text-[11px] font-semibold text-crimson-700 dark:text-crimson-400">Langkah 1 dari 2</p>
                    <h2 className="mt-1 text-sm font-semibold text-cocoa-900 dark:text-zinc-100">Pilih Isi Undangan</h2>
                    <p className="mt-1 text-xs leading-relaxed text-cocoa-500 dark:text-zinc-400">
                        Pilih sesuai kebutuhan. Harga dasar tema sudah termasuk teks, jadwal, peta Google Maps, RSVP, ucapan doa, musik YouTube, dan check-in QR tamu.
                    </p>
                </div>

                <div className="space-y-2">
                    <div className="text-[11px] font-medium text-cocoa-600 dark:text-zinc-400">Pilih salah satu:</div>
                    <label className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border px-4 py-3.5 transition ${!includePhoto ? 'border-crimson-500 bg-crimson-50/50 ring-1 ring-crimson-500/30 dark:border-crimson-700 dark:bg-crimson-950/25' : 'border-cream-300 dark:border-zinc-700'}`}>
                        <div>
                            <div className="text-sm font-semibold text-cocoa-900 dark:text-zinc-100">Tanpa foto</div>
                            <div className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">
                                Tampilan fokus ke teks, jadwal, peta, RSVP, dan ucapan. Cocok kalau tidak ingin pakai foto.
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                            <span className="text-xs font-semibold text-cocoa-700 tabular-nums dark:text-zinc-300">Tidak ada tambahan</span>
                            <input
                                type="radio"
                                name="photoOption"
                                checked={!includePhoto}
                                onChange={() => {
                                    setIncludePhoto(false);
                                    resetPromo();
                                }}
                                className="mt-0.5 h-4 w-4 accent-crimson-700"
                            />
                        </div>
                    </label>

                    <label className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border px-4 py-3.5 transition ${includePhoto ? 'border-crimson-500 bg-crimson-50/50 ring-1 ring-crimson-500/30 dark:border-crimson-700 dark:bg-crimson-950/25' : 'border-cream-300 dark:border-zinc-700'}`}>
                        <div>
                            <div className="text-sm font-semibold text-cocoa-900 dark:text-zinc-100">Pakai foto</div>
                            <div className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">
                                Tampilkan foto sampul, foto tiap halaman, dan galeri slideshow. Foto bisa diunggah dari menu Edit setelah ini.
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                            <span className="text-xs font-semibold text-crimson-700 tabular-nums dark:text-crimson-300">
                                {theme.photoPrice > 0 ? `+${formatRupiah(theme.photoPrice)}` : 'Termasuk'}
                            </span>
                            <input
                                type="radio"
                                name="photoOption"
                                checked={includePhoto}
                                onChange={() => {
                                    setIncludePhoto(true);
                                    resetPromo();
                                }}
                                className="mt-0.5 h-4 w-4 accent-crimson-700"
                            />
                        </div>
                    </label>
                </div>

                <label className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border px-4 py-3.5 transition ${includeVideo ? 'border-crimson-500 bg-crimson-50/50 ring-1 ring-crimson-500/30 dark:border-crimson-700 dark:bg-crimson-950/25' : 'border-cream-300 dark:border-zinc-700'}`}>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-cocoa-900 dark:text-zinc-100">Tambah video sampul</span>
                            <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-medium text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300">Opsional</span>
                        </div>
                        <div className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">
                            Video pendek berputar otomatis di halaman pembuka. Bisa dipilih sekarang atau dilewati.
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                        <span className="text-xs font-semibold text-crimson-700 tabular-nums dark:text-crimson-300">
                            {theme.videoPrice > 0 ? `+${formatRupiah(theme.videoPrice)}` : 'Termasuk'}
                        </span>
                        <input
                            type="checkbox"
                            checked={includeVideo}
                            onChange={(e) => {
                                setIncludeVideo(e.target.checked);
                                resetPromo();
                            }}
                            className="mt-0.5 h-4 w-4 accent-crimson-700"
                        />
                    </div>
                </label>

                {serviceBuild.enabled && (
                    <label className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border px-4 py-3.5 transition ${includeServiceBuild ? 'border-crimson-500 bg-crimson-50/50 ring-1 ring-crimson-500/30 dark:border-crimson-700 dark:bg-crimson-950/25' : 'border-cream-300 dark:border-zinc-700'}`}>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-cocoa-900 dark:text-zinc-100">{serviceBuild.label}</span>
                                <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-medium text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300">Opsional</span>
                            </div>
                            <div className="mt-0.5 text-xs text-cocoa-500 dark:text-zinc-400">
                                Tidak sempat isi sendiri? Tim kami bantu rapikan teks, foto, dan susunan undanganmu sampai siap dibagikan.
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                            <span className="text-xs font-semibold text-crimson-700 tabular-nums dark:text-crimson-300">+{formatRupiah(serviceBuild.fee)}</span>
                            <input
                                type="checkbox"
                                checked={includeServiceBuild}
                                onChange={(e) => {
                                    setIncludeServiceBuild(e.target.checked);
                                    resetPromo();
                                }}
                                className="mt-0.5 h-4 w-4 accent-crimson-700"
                            />
                        </div>
                    </label>
                )}

                <p className="text-[11px] leading-relaxed text-cocoa-500 dark:text-zinc-400">
                    Tenang, pilihan ini bisa diubah selama belum bayar. Kalau sudah buat pesanan dan ingin ganti, cukup buat QRIS baru dari halaman pesanan.
                </p>
            </div>

            <div className="ui-card space-y-3 p-5">
                <div>
                    <p className="text-[11px] font-semibold text-crimson-700 dark:text-crimson-400">Langkah 2 dari 2</p>
                    <label className="ui-label mt-1 block">Kode Promo (opsional)</label>
                    <p className="mt-1 text-[11px] text-cocoa-500 dark:text-zinc-400">Punya kode promo? Masukkan lalu tekan Cek Promo. Kalau tidak punya, langsung lewati.</p>
                </div>
                <div className="flex gap-2">
                    <input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="Masukkan kode promo" className="ui-input uppercase" />
                    <button type="button" onClick={checkPromo} className="ui-btn ui-btn-secondary ui-btn-sm shrink-0">
                        Cek Promo
                    </button>
                </div>
                {promoNote && <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{promoNote}</div>}

                <div className="space-y-1.5 border-t border-cream-300 pt-3 text-sm dark:border-zinc-800">
                    <div className="flex justify-between text-cocoa-600 dark:text-zinc-400">
                        <span>Tema {theme.name}</span>
                        <span className="tabular-nums">{formatRupiah(theme.basePrice)}</span>
                    </div>
                    {includePhoto && theme.photoPrice > 0 && (
                        <div className="flex justify-between text-cocoa-600 dark:text-zinc-400">
                            <span>Add-on foto</span>
                            <span className="tabular-nums">+{formatRupiah(theme.photoPrice)}</span>
                        </div>
                    )}
                    {includeVideo && theme.videoPrice > 0 && (
                        <div className="flex justify-between text-cocoa-600 dark:text-zinc-400">
                            <span>Add-on video</span>
                            <span className="tabular-nums">+{formatRupiah(theme.videoPrice)}</span>
                        </div>
                    )}
                    {discount > 0 && (
                        <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                            <span>Potongan promo</span>
                            <span className="tabular-nums">-{formatRupiah(discount)}</span>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-cream-200 pt-2 font-semibold dark:border-zinc-800">
                        <span>Estimasi total (sebelum kode unik)</span>
                        <strong className="tabular-nums">{formatRupiah(total)}</strong>
                    </div>
                </div>
            </div>

            <div className="ui-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="min-w-0">
                    <div className="truncate text-[11px] text-cocoa-500 dark:text-zinc-400">
                        {theme.name} • {includePhoto ? 'Dengan foto' : 'Tanpa foto'}{includeVideo ? ' + Video' : ''}{serviceBuild.enabled && includeServiceBuild ? ' + Jasa dibuatkan' : ''}
                    </div>
                    <div className="text-sm font-semibold text-cocoa-900 tabular-nums dark:text-zinc-100">
                        {formatRupiah(total)}
                    </div>
                </div>
                <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md shrink-0 disabled:opacity-60">
                    {busy ? 'Membuat QRIS...' : 'Lanjut Bayar QRIS →'}
                </button>
            </div>
        </form>
    );
}
