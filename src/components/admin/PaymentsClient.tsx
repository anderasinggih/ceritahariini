'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { formatRupiah, toWhatsappIntl } from '@/lib/format';

interface PaymentRow {
    id: number;
    orderCode: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    invitationTitle: string;
    invitationSlug: string;
    themeName: string | null;
    packageName: string;
    promoCode: string | null;
    baseAmount: number;
    discountAmount: number;
    uniqueCode: number;
    totalAmount: number;
    status: string;
    createdAt: string;
    expiresAt: string;
    paidAt: string | null;
    proofSubmittedAt: string | null;
    transferAmount: number | null;
    verifiedByName: string | null;
    rejectionReason: string | null;
    proofUrl: string | null;
    payerName: string | null;
    note: string | null;
}

const STATUS_OPTIONS = [
    { value: 'unpaid', label: 'Belum Dibayar' },
    { value: 'pending_verification', label: 'Menunggu' },
    { value: 'paid', label: 'Lunas' },
    { value: 'rejected', label: 'Ditolak' },
    { value: 'expired', label: 'Kedaluwarsa' },
];

const statusLabel = (status: string) => STATUS_OPTIONS.find((s) => s.value === status)?.label || status;

function statusBadgeClass(status: string): string {
    if (status === 'paid') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
    if (status === 'pending_verification') return 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';
    if (status === 'rejected') return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300';
    return 'bg-cream-200 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300';
}

export function PaymentsClient({ orders }: { orders: PaymentRow[] }) {
    const router = useRouter();
    const [busyId, setBusyId] = useState<number | null>(null);
    const [err, setErr] = useState('');
    const [lightbox, setLightbox] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [statusPanelOpen, setStatusPanelOpen] = useState(false);
    const [rejectPanelOpen, setRejectPanelOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [draftStatus, setDraftStatus] = useState('unpaid');
    const [draftNote, setDraftNote] = useState('');

    const selectedOrder = orders.find((o) => o.id === selectedId) ?? null;

    const openDetail = (o: PaymentRow) => {
        setSelectedId(o.id);
        setDraftStatus(o.status);
        setDraftNote('');
        setRejectReason('');
        setStatusPanelOpen(false);
        setRejectPanelOpen(false);
        setErr('');
    };

    const runAction = async (orderId: number, payload: Record<string, unknown>, closeAfter = false) => {
        setBusyId(orderId);
        setErr('');
        try {
            const res = await fetch(`/api/admin/payments/${orderId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal memproses.');
                return;
            }
            setStatusPanelOpen(false);
            setRejectPanelOpen(false);
            if (closeAfter) {
                setSelectedId(null);
            }
            router.refresh();
        } finally {
            setBusyId(null);
        }
    };

    const q = search.trim().toLowerCase();
    const filtered = orders.filter((o) => {
        if (statusFilter !== 'all' && o.status !== statusFilter) return false;
        if (!q) return true;
        return (
            o.orderCode.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q) ||
            o.customerEmail.toLowerCase().includes(q) ||
            o.customerPhone.toLowerCase().includes(q) ||
            o.invitationTitle.toLowerCase().includes(q) ||
            o.packageName.toLowerCase().includes(q) ||
            (o.payerName || '').toLowerCase().includes(q)
        );
    });

    const totalPaidAmount = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.totalAmount, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending_verification').length;
    const paidCount = orders.filter((o) => o.status === 'paid').length;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Total Transaksi</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">{orders.length}</div>
                </div>
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Menunggu Cek</div>
                    <div className="mt-1 text-lg font-semibold text-crimson-700 tabular-nums sm:text-2xl dark:text-crimson-400">{pendingCount}</div>
                </div>
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Lunas</div>
                    <div className="mt-1 text-lg font-semibold text-emerald-700 tabular-nums sm:text-2xl dark:text-emerald-400">{paidCount}</div>
                </div>
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Total Masuk</div>
                    <div className="mt-1 truncate text-base font-semibold tabular-nums sm:text-2xl">{formatRupiah(totalPaidAmount)}</div>
                </div>
            </div>

            <div className="ui-card overflow-hidden">
                <div className="space-y-3 border-b border-cream-300 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-zinc-800">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-sm font-semibold">Transaksi ({filtered.length})</h2>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode, nama, WA, undangan..."
                            className="ui-input w-full sm:max-w-xs"
                        />
                    </div>
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                        {[{ value: 'all', label: 'Semua' }, ...STATUS_OPTIONS].map((st) => (
                            <button
                                key={st.value}
                                type="button"
                                onClick={() => setStatusFilter(st.value)}
                                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                    statusFilter === st.value
                                        ? 'bg-crimson-700 text-white'
                                        : 'bg-crimson-50 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                }`}
                            >
                                {st.label}
                            </button>
                        ))}
                    </div>
                </div>

                {err && !selectedOrder && (
                    <div className="border-b border-cream-300 px-4 py-2.5 text-xs text-red-600 dark:border-zinc-800">{err}</div>
                )}

                <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                    {filtered.length === 0 ? (
                        <div className="px-4 py-10 text-center text-xs text-cocoa-500">Tidak ada transaksi yang cocok.</div>
                    ) : (
                        filtered.map((o) => (
                            <button
                                key={o.id}
                                type="button"
                                onClick={() => openDetail(o)}
                                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-cream-100/70 sm:px-5 sm:py-3.5 dark:hover:bg-zinc-900/60"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="truncate text-xs font-semibold tabular-nums sm:text-sm">{o.orderCode}</span>
                                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadgeClass(o.status)}`}>
                                            {statusLabel(o.status)}
                                        </span>
                                    </div>
                                    <div className="mt-0.5 truncate text-xs text-cocoa-600 dark:text-zinc-400">
                                        {o.customerName} · {o.invitationTitle}
                                    </div>
                                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cocoa-400 dark:text-zinc-500">
                                        <span className="truncate">{o.createdAt}</span>
                                        {o.proofUrl && <span className="shrink-0 font-medium text-crimson-700 dark:text-crimson-400">· Ada Bukti</span>}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                    <div className="text-right">
                                        <div className="text-xs font-semibold tabular-nums sm:text-sm">{formatRupiah(o.totalAmount)}</div>
                                        {o.themeName && (
                                            <div className="max-w-[96px] truncate text-[10px] text-cocoa-500 dark:text-zinc-400">{o.themeName}</div>
                                        )}
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-cocoa-400" />
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {selectedOrder && (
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
                                    <span className="text-sm font-semibold tabular-nums">{selectedOrder.orderCode}</span>
                                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusBadgeClass(selectedOrder.status)}`}>
                                        {statusLabel(selectedOrder.status)}
                                    </span>
                                </div>
                                <div className="mt-1 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                    {selectedOrder.invitationTitle}
                                    {selectedOrder.invitationSlug ? ` (/${selectedOrder.invitationSlug})` : ''}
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

                        {err && <div className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">{err}</div>}

                        <div className="mt-4 space-y-4 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0">
                                    <div className="font-semibold text-cocoa-900 dark:text-zinc-100">{selectedOrder.customerName}</div>
                                    <div className="truncate text-cocoa-500 dark:text-zinc-400">
                                        {selectedOrder.customerEmail}{selectedOrder.customerPhone ? ` · ${selectedOrder.customerPhone}` : ''}
                                    </div>
                                </div>
                                {selectedOrder.customerPhone && (
                                    <a
                                        href={`https://wa.me/${toWhatsappIntl(selectedOrder.customerPhone)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="ui-btn ui-btn-secondary ui-btn-sm shrink-0"
                                    >
                                        WhatsApp
                                    </a>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-y border-cream-300 py-3 dark:border-zinc-800">
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Tema &amp; Opsi</div>
                                    <div className="font-medium text-cocoa-800 dark:text-zinc-200">
                                        {selectedOrder.themeName || 'Tema'} ({selectedOrder.packageName})
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Waktu Dibuat</div>
                                    <div className="tabular-nums text-cocoa-800 dark:text-zinc-200">{selectedOrder.createdAt}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Batas Bayar</div>
                                    <div className="tabular-nums text-cocoa-800 dark:text-zinc-200">{selectedOrder.expiresAt}</div>
                                </div>
                                {selectedOrder.paidAt && (
                                    <div>
                                        <div className="text-[11px] text-cocoa-400">Lunas</div>
                                        <div className="font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                                            {selectedOrder.paidAt}{selectedOrder.verifiedByName ? ` (${selectedOrder.verifiedByName})` : ''}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-cocoa-600 dark:text-zinc-400">
                                    <span>Subtotal tema &amp; opsi</span>
                                    <span className="tabular-nums">{formatRupiah(selectedOrder.baseAmount)}</span>
                                </div>
                                {selectedOrder.discountAmount > 0 && (
                                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                        <span>Promo {selectedOrder.promoCode || ''}</span>
                                        <span className="tabular-nums">-{formatRupiah(selectedOrder.discountAmount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-cocoa-600 dark:text-zinc-400">
                                    <span>Kode unik</span>
                                    <span className="tabular-nums">+{formatRupiah(selectedOrder.uniqueCode)}</span>
                                </div>
                                <div className="flex justify-between pt-1 text-sm font-semibold text-crimson-700 dark:text-crimson-300">
                                    <span>Total Tagihan</span>
                                    <span className="tabular-nums">{formatRupiah(selectedOrder.totalAmount)}</span>
                                </div>
                                {selectedOrder.transferAmount !== null && selectedOrder.transferAmount !== selectedOrder.totalAmount && (
                                    <div className="text-[11px] text-amber-700 dark:text-amber-400">
                                        Nominal transfer dilaporkan: {formatRupiah(selectedOrder.transferAmount)}
                                    </div>
                                )}
                            </div>

                            {selectedOrder.rejectionReason && (
                                <div className="rounded-xl bg-red-50 px-3 py-2 text-red-700 dark:bg-red-950/40 dark:text-red-300">
                                    Alasan tolak: {selectedOrder.rejectionReason}
                                </div>
                            )}

                            {selectedOrder.proofUrl && (
                                <div className="flex items-center gap-3 rounded-2xl border border-cream-300 p-3 dark:border-zinc-800">
                                    <button type="button" onClick={() => setLightbox(selectedOrder.proofUrl || '')} className="shrink-0">
                                        <img src={selectedOrder.proofUrl} alt="Bukti pembayaran" className="h-16 w-16 rounded-xl object-cover" />
                                    </button>
                                    <div className="min-w-0 space-y-0.5 text-cocoa-600 dark:text-zinc-400">
                                        <div className="truncate font-medium text-cocoa-900 dark:text-zinc-200">Pengirim: {selectedOrder.payerName || '-'}</div>
                                        {selectedOrder.proofSubmittedAt && <div>Dikirim: {selectedOrder.proofSubmittedAt}</div>}
                                        {selectedOrder.note && <div className="truncate">Catatan: {selectedOrder.note}</div>}
                                        <button type="button" onClick={() => setLightbox(selectedOrder.proofUrl || '')} className="text-[11px] font-medium text-crimson-700 underline dark:text-crimson-400">
                                            Perbesar bukti
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2.5 border-t border-cream-300 pt-3 dark:border-zinc-800">
                                <div className="flex flex-wrap gap-2">
                                    {selectedOrder.status === 'pending_verification' && (
                                        <>
                                            <button
                                                type="button"
                                                disabled={busyId === selectedOrder.id}
                                                onClick={() => void runAction(selectedOrder.id, { action: 'approve' })}
                                                className="ui-btn ui-btn-primary ui-btn-sm flex-1 disabled:opacity-60"
                                            >
                                                Setujui &amp; Aktifkan
                                            </button>
                                            <button
                                                type="button"
                                                disabled={busyId === selectedOrder.id}
                                                onClick={() => { setRejectPanelOpen((v) => !v); setStatusPanelOpen(false); }}
                                                className="ui-btn ui-btn-secondary ui-btn-sm flex-1 disabled:opacity-60"
                                            >
                                                Tolak
                                            </button>
                                        </>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => { setStatusPanelOpen((v) => !v); setRejectPanelOpen(false); }}
                                        className="ui-btn ui-btn-secondary ui-btn-sm"
                                    >
                                        {statusPanelOpen ? 'Tutup Status' : 'Ubah Status'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={busyId === selectedOrder.id}
                                        onClick={() => {
                                            if (window.confirm('Pindahkan transaksi ini ke status dibatalkan?')) {
                                                void runAction(selectedOrder.id, { action: 'soft_delete', reason: 'Dibatalkan oleh admin' });
                                            }
                                        }}
                                        className="ui-btn ui-btn-secondary ui-btn-sm disabled:opacity-60"
                                    >
                                        Batalkan
                                    </button>
                                    <button
                                        type="button"
                                        disabled={busyId === selectedOrder.id}
                                        onClick={() => {
                                            if (window.confirm('Hapus transaksi ini secara permanen? Data tidak bisa dikembalikan.')) {
                                                void runAction(selectedOrder.id, { action: 'hard_delete' }, true);
                                            }
                                        }}
                                        className="rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:hover:bg-red-950/30"
                                    >
                                        Hapus
                                    </button>
                                </div>

                                {rejectPanelOpen && (
                                    <div className="space-y-2 rounded-2xl border border-red-200 bg-red-50/60 p-3 dark:border-red-900/50 dark:bg-red-950/30">
                                        <input
                                            value={rejectReason}
                                            onChange={(e) => setRejectReason(e.target.value)}
                                            placeholder="Tulis alasan penolakan (min. 3 karakter)..."
                                            className="ui-input"
                                        />
                                        <button
                                            type="button"
                                            disabled={busyId === selectedOrder.id}
                                            onClick={() => void runAction(selectedOrder.id, { action: 'reject', reason: rejectReason })}
                                            className="ui-btn ui-btn-primary ui-btn-sm w-full disabled:opacity-60"
                                        >
                                            Konfirmasi Penolakan
                                        </button>
                                    </div>
                                )}

                                {statusPanelOpen && (
                                    <div className="grid gap-2 rounded-2xl border border-cream-300 bg-cream-100/70 p-3 sm:grid-cols-[1fr_1fr_auto] dark:border-zinc-800 dark:bg-zinc-900/50">
                                        <select value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} className="ui-input ui-select">
                                            {STATUS_OPTIONS.map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                        <input value={draftNote} onChange={(e) => setDraftNote(e.target.value)} placeholder="Catatan (opsional)" className="ui-input" />
                                        <button
                                            type="button"
                                            disabled={busyId === selectedOrder.id}
                                            onClick={() => void runAction(selectedOrder.id, { action: 'update_status', status: draftStatus, note: draftNote })}
                                            className="ui-btn ui-btn-primary ui-btn-sm disabled:opacity-60"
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

            {lightbox && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" onClick={() => setLightbox('')}>
                    <img src={lightbox} alt="Bukti pembayaran" className="max-h-[90vh] max-w-full rounded-2xl object-contain" />
                </div>
            )}
        </div>
    );
}
