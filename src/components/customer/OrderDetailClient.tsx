'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { formatDateId, formatRupiah } from '@/lib/format';
import { QrisCanvas } from '@/components/ui/QrisCanvas';

const STATUS_LABEL: Record<string, string> = {
    unpaid: 'Belum Dibayar',
    pending_verification: 'Menunggu Verifikasi Admin',
    paid: 'Lunas & Aktif',
    rejected: 'Perlu Perbaikan',
    expired: 'Kedaluwarsa',
    cancelled: 'Dibatalkan',
};

export function OrderDetailClient({
    order,
}: {
    order: {
        id: number;
        orderCode: string;
        status: string;
        totalAmount: number;
        baseAmount: number;
        discountAmount: number;
        uniqueCode: number;
        promoCode: string | null;
        qrisPayload: string;
        rejectionReason: string | null;
        invitationId: number;
        invitationTitle: string;
        invitationSlug: string;
        themeName: string;
        invitationExpiresAt: string | null;
        createdAtFormatted: string;
        expiresAtFormatted: string;
        paidAtFormatted: string | null;
        proofSubmittedFormatted: string | null;
        payerName: string | null;
        paidAt: string | null;
        packageName: string;
        appUrl: string;
    };
}) {
    const router = useRouter();
    const [payerName, setPayerName] = useState('');
    const [note, setNote] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    const liveUrl = order.invitationSlug ? `${order.appUrl}/${order.invitationSlug}` : '';
    const waShareText = `Halo, kami mengundang Anda untuk hadir di acara ${order.invitationTitle}. Buka undangan di sini: ${liveUrl}`;
    const waShareHref = `https://wa.me/?text=${encodeURIComponent(waShareText)}`;

    useEffect(() => {
        if (order.status !== 'pending_verification') {
            return;
        }
        const id = window.setInterval(() => {
            router.refresh();
        }, 8000);
        return () => window.clearInterval(id);
    }, [order.status, router]);

    const copyLink = async () => {
        if (!liveUrl) {
            return;
        }
        try {
            await navigator.clipboard.writeText(liveUrl);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        } catch {
            return;
        }
    };

    const submitProof = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            setErr('Pilih foto bukti bayar terlebih dahulu.');
            return;
        }
        setErr('');
        setMsg('');
        setBusy(true);
        try {
            const fd = new FormData();
            fd.append('payer_name', payerName);
            fd.append('transfer_amount', String(order.totalAmount));
            fd.append('note', note);
            fd.append('proof_image', file);

            const res = await fetch(`/api/customer/orders/${order.id}/proof`, { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal mengirim bukti pembayaran.');
                return;
            }
            setMsg(data.message);
            router.refresh();
        } finally {
            setBusy(false);
        }
    };

    if (order.status === 'paid') {
        return (
            <div className="mx-auto max-w-3xl space-y-5">
                <div className="ui-card space-y-5 p-6 text-center sm:p-8">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    <div>
                        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                            Pembayaran Lunas
                        </span>
                        <h2 className="mt-3 text-xl font-semibold tracking-tight text-cocoa-900 sm:text-2xl dark:text-zinc-100">
                            Undanganmu sudah aktif!
                        </h2>
                        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-cocoa-600 sm:text-sm dark:text-zinc-400">
                            Undangan <strong>{order.invitationTitle}</strong> sudah bisa dibuka dan dibagikan ke semua tamu.
                            {order.invitationExpiresAt ? ` Aktif sampai ${formatDateId(order.invitationExpiresAt)}.` : ' Aktif selamanya.'}
                        </p>
                    </div>

                    {liveUrl && (
                        <div className="rounded-2xl border border-cream-300 bg-[#fdf7f8] p-4 text-left dark:border-zinc-800 dark:bg-[#1e1e24]">
                            <div className="text-[11px] font-medium text-cocoa-500 dark:text-zinc-400">Tautan Undangan Kamu</div>
                            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                                <div className="min-w-0 flex-1 truncate rounded-xl bg-white px-3.5 py-2.5 text-xs font-medium text-cocoa-900 shadow-xs dark:bg-[#141418] dark:text-zinc-100">
                                    {liveUrl}
                                </div>
                                <button type="button" onClick={copyLink} className="ui-btn ui-btn-secondary ui-btn-sm shrink-0">
                                    {copied ? 'Tersalin ✓' : 'Salin Tautan'}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
                        {liveUrl && (
                            <a href={`/${order.invitationSlug}`} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-md w-full">
                                Buka Undangan →
                            </a>
                        )}
                        <Link href={`/invitations/${order.invitationId}/guests`} className="ui-btn ui-btn-secondary ui-btn-md w-full">
                            Atur Nama Tamu &amp; QR
                        </Link>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 border-t border-cream-300 pt-4 text-xs dark:border-zinc-800">
                        {liveUrl && (
                            <a href={waShareHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                                Bagikan ke WhatsApp
                            </a>
                        )}
                        <span className="text-cocoa-300 dark:text-zinc-700">|</span>
                        <Link href={`/invitations/${order.invitationId}/edit`} className="font-medium text-cocoa-700 hover:text-crimson-700 dark:text-zinc-300">
                            Edit Isi Undangan
                        </Link>
                        <span className="text-cocoa-300 dark:text-zinc-700">|</span>
                        <Link href="/dashboard" className="font-medium text-cocoa-700 hover:text-crimson-700 dark:text-zinc-300">
                            Ke Dashboard
                        </Link>
                    </div>
                </div>

                <div className="ui-card space-y-3 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold">Langkah Selanjutnya</h3>
                        <span className="text-[11px] text-cocoa-500 dark:text-zinc-400">Biar makin rapi</span>
                    </div>
                    <ol className="space-y-2.5 text-xs leading-relaxed text-cocoa-600 dark:text-zinc-400">
                        <li className="flex gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-[11px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">1</span>
                            <span>Masuk ke <strong>Atur Nama Tamu &amp; QR</strong> untuk menambah daftar tamu dan buat tautan personal dengan nama masing-masing tamu.</span>
                        </li>
                        <li className="flex gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-[11px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">2</span>
                            <span>Cek hasil akhir lewat tombol <strong>Buka Undangan</strong>, lalu langsung bagikan tautannya ke WhatsApp keluarga &amp; teman.</span>
                        </li>
                        <li className="flex gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-[11px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">3</span>
                            <span>Pantau konfirmasi hadir (RSVP), ucapan doa, dan scan QR kehadiran tamu kapan saja dari Dashboard.</span>
                        </li>
                    </ol>
                </div>

                <div className="ui-card space-y-2.5 p-5 text-xs sm:p-6">
                    <div className="flex items-center justify-between border-b border-cream-300 pb-2.5 dark:border-zinc-800">
                        <span className="font-semibold text-cocoa-900 dark:text-zinc-100">Rincian Pembayaran</span>
                        <span className="font-mono text-[11px] text-cocoa-500 dark:text-zinc-400">{order.orderCode}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-cocoa-500 dark:text-zinc-400">Tema &amp; Opsi</span>
                        <span className="font-medium">{order.packageName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-cocoa-500 dark:text-zinc-400">Waktu pesan</span>
                        <span className="tabular-nums">{order.createdAtFormatted}</span>
                    </div>
                    {order.proofSubmittedFormatted && (
                        <div className="flex justify-between">
                            <span className="text-cocoa-500 dark:text-zinc-400">Bukti dikirim</span>
                            <span className="tabular-nums">{order.proofSubmittedFormatted}{order.payerName ? ` (${order.payerName})` : ''}</span>
                        </div>
                    )}
                    {order.paidAtFormatted && (
                        <div className="flex justify-between">
                            <span className="text-cocoa-500 dark:text-zinc-400">Waktu lunas</span>
                            <span className="font-medium text-emerald-700 tabular-nums dark:text-emerald-400">{order.paidAtFormatted}</span>
                        </div>
                    )}
                    <div className="flex justify-between">
                        <span className="text-cocoa-500 dark:text-zinc-400">Harga tema &amp; opsi</span>
                        <span className="tabular-nums">{formatRupiah(order.baseAmount)}</span>
                    </div>
                    {order.discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                            <span>Diskon{order.promoCode ? ` (${order.promoCode})` : ''}</span>
                            <span className="tabular-nums">-{formatRupiah(order.discountAmount)}</span>
                        </div>
                    )}
                    {order.uniqueCode > 0 && (
                        <div className="flex justify-between">
                            <span className="text-cocoa-500 dark:text-zinc-400">Kode unik</span>
                            <span className="tabular-nums">+{formatRupiah(order.uniqueCode)}</span>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-cream-300 pt-2.5 text-sm font-semibold dark:border-zinc-800">
                        <span>Total Dibayar</span>
                        <span className="tabular-nums">{formatRupiah(order.totalAmount)}</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="grid max-w-4xl gap-6 lg:grid-cols-12">
            <div className="ui-card space-y-4 p-6 text-center lg:col-span-6">
                <div className="text-xs font-semibold text-crimson-700">QRIS Pembayaran Otomatis</div>
                <div className="text-2xl font-semibold tabular-nums">{formatRupiah(order.totalAmount)}</div>
                <div className="text-xs text-cocoa-500 dark:text-zinc-400">
                    {order.orderCode} | {order.invitationTitle} | {order.packageName} ({order.themeName})
                </div>

                <QrisCanvas payload={order.qrisPayload} orderCode={order.orderCode} />

                <div className="rounded-xl bg-cream-100 px-4 py-3 text-left text-[11px] leading-relaxed text-cocoa-700 dark:bg-zinc-900 dark:text-zinc-300">
                    <strong>Cara bayar:</strong> scan QRIS ini dari aplikasi bank/e-wallet, pastikan nominalnya <strong>persis {formatRupiah(order.totalAmount)}</strong> (termasuk kode unik), lalu kirim foto bukti bayar di formulir sebelah.
                </div>

                <div className="space-y-1 border-t border-cream-300 pt-3 text-left text-xs dark:border-zinc-800">
                    <div className="flex justify-between"><span>Waktu transaksi</span><span className="tabular-nums">{order.createdAtFormatted}</span></div>
                    <div className="flex justify-between"><span>Batas bayar</span><span className="tabular-nums">{order.expiresAtFormatted}</span></div>
                    {order.proofSubmittedFormatted && (
                        <div className="flex justify-between"><span>Bukti dikirim</span><span className="tabular-nums">{order.proofSubmittedFormatted}</span></div>
                    )}
                    <div className="flex justify-between"><span>Harga tema &amp; opsi</span><span className="tabular-nums">{formatRupiah(order.baseAmount)}</span></div>
                    {order.discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-700"><span>Diskon{order.promoCode ? ` (${order.promoCode})` : ''}</span><span className="tabular-nums">-{formatRupiah(order.discountAmount)}</span></div>
                    )}
                    {order.uniqueCode > 0 && (
                        <div className="flex justify-between"><span>Kode unik</span><span className="tabular-nums">+{formatRupiah(order.uniqueCode)}</span></div>
                    )}
                </div>
            </div>

            <div className="ui-card space-y-4 p-6 lg:col-span-6">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold">Konfirmasi Pembayaran</h2>
                    <span className="rounded-full bg-crimson-50 px-2.5 py-1 text-[11px] font-medium text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                        {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                </div>

                {order.status === 'pending_verification' && (
                    <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                        Bukti pembayaran sudah kami terima dan sedang dicek admin. Halaman ini akan berubah otomatis begitu disetujui.
                    </div>
                )}

                {order.rejectionReason && (
                    <div className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-800">
                        Ditolak admin: {order.rejectionReason}
                    </div>
                )}
                {msg && <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">{msg}</div>}
                {err && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800">{err}</div>}

                {(order.status === 'unpaid' || order.status === 'rejected' || order.status === 'expired') && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream-200/80 px-4 py-3 text-xs dark:bg-zinc-900">
                        <span className="text-cocoa-700 dark:text-zinc-300">Ingin ubah pilihan foto/video atau pakai kode promo?</span>
                        <Link href={`/orders/create/${order.invitationId}`} className="font-semibold text-crimson-700 underline dark:text-crimson-400">
                            Ubah Pilihan / Buat QRIS Baru
                        </Link>
                    </div>
                )}

                <form onSubmit={submitProof} className="space-y-3">
                    <div>
                        <label className="ui-label">Nama Pengirim</label>
                        <input value={payerName} onChange={(e) => setPayerName(e.target.value)} required className="ui-input mt-1.5" placeholder="Nama pemilik rekening / e-wallet" />
                    </div>
                    <div>
                        <label className="ui-label">Foto Bukti Transfer QRIS</label>
                        <input type="file" accept="image/*" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="ui-file mt-1.5" />
                        <p className="mt-1.5 text-[11px] text-cocoa-500 dark:text-zinc-400">Screenshot/ foto layar yang jelas. Nominal transfer harus sama: {formatRupiah(order.totalAmount)}.</p>
                    </div>
                    <div>
                        <label className="ui-label">Catatan (opsional)</label>
                        <input value={note} onChange={(e) => setNote(e.target.value)} className="ui-input mt-1.5" placeholder="Misal: Bayar lewat BCA Mobile" />
                    </div>
                    <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md w-full">
                        {busy ? 'Mengirim...' : order.status === 'pending_verification' ? 'Kirim Ulang Bukti Pembayaran' : 'Saya Sudah Bayar, Kirim Bukti'}
                    </button>
                    <p className="text-center text-[11px] text-cocoa-500 dark:text-zinc-400">Setelah dikirim, admin akan cek dan undanganmu aktif otomatis.</p>
                </form>
            </div>
        </div>
    );
}
