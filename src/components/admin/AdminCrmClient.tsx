'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { formatRupiah, toWhatsappIntl } from '@/lib/format';

export interface CrmCustomerRow {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    crmStage: 'baru' | 'prospek' | 'aktif' | 'prioritas' | 'tidak_aktif';
    crmNote: string | null;
    isActive: boolean;
    invitationCount: number;
    activeInvitationCount: number;
    orderCount: number;
    totalSpend: number;
    joinedAt: string;
}

const STAGE_LABELS: Record<CrmCustomerRow['crmStage'], string> = {
    baru: 'Baru',
    prospek: 'Prospek',
    aktif: 'Aktif',
    prioritas: 'Prioritas',
    tidak_aktif: 'Tidak Aktif',
};

export function AdminCrmClient({ customers }: { customers: CrmCustomerRow[] }) {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [stageFilter, setStageFilter] = useState<string>('all');
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [notes, setNotes] = useState<Record<number, string>>(
        Object.fromEntries(customers.map((c) => [c.id, c.crmNote ?? ''])),
    );
    const [busyId, setBusyId] = useState<number | null>(null);
    const [feedback, setFeedback] = useState('');

    const selected = customers.find((c) => c.id === selectedId) ?? null;

    const saveCrm = async (
        id: number,
        payload: { crmStage?: CrmCustomerRow['crmStage']; crmNote?: string },
    ) => {
        setBusyId(id);
        setFeedback('');
        try {
            const res = await fetch(`/api/admin/crm/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                setFeedback('Data CRM diperbarui.');
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    const filtered = customers.filter((c) => {
        const matchStage = stageFilter === 'all' || c.crmStage === stageFilter;
        const q = search.trim().toLowerCase();
        const matchQuery =
            !q ||
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            (c.phone || '').toLowerCase().includes(q);
        return matchStage && matchQuery;
    });

    const totalRevenue = customers.reduce((s, c) => s + c.totalSpend, 0);
    const activeCustomers = customers.filter((c) => c.activeInvitationCount > 0 || c.crmStage === 'aktif' || c.crmStage === 'prioritas').length;
    const prospectCustomers = customers.filter((c) => c.crmStage === 'prospek' || (c.invitationCount > 0 && c.totalSpend === 0)).length;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Total Pelanggan</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">{customers.length}</div>
                </div>
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Pelanggan Aktif</div>
                    <div className="mt-1 text-lg font-semibold text-crimson-700 tabular-nums sm:text-2xl dark:text-crimson-400">{activeCustomers}</div>
                </div>
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Prospek</div>
                    <div className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">{prospectCustomers}</div>
                </div>
                <div className="ui-card p-3.5 sm:p-4">
                    <div className="text-[11px] text-cocoa-500 dark:text-zinc-400">Total Belanja</div>
                    <div className="mt-1 truncate text-base font-semibold tabular-nums sm:text-2xl">{formatRupiah(totalRevenue)}</div>
                </div>
            </div>

            <div className="ui-card overflow-hidden">
                <div className="space-y-3 border-b border-cream-300 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-zinc-800">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-sm font-semibold">Pelanggan ({filtered.length})</h2>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, email, atau nomor WA..."
                            className="ui-input w-full sm:max-w-xs"
                        />
                    </div>
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                        {[
                            { k: 'all', l: 'Semua' },
                            { k: 'baru', l: 'Baru' },
                            { k: 'prospek', l: 'Prospek' },
                            { k: 'aktif', l: 'Aktif' },
                            { k: 'prioritas', l: 'Prioritas' },
                            { k: 'tidak_aktif', l: 'Tidak Aktif' },
                        ].map((tab) => (
                            <button
                                key={tab.k}
                                type="button"
                                onClick={() => setStageFilter(tab.k)}
                                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                    stageFilter === tab.k
                                        ? 'bg-crimson-700 text-white'
                                        : 'bg-crimson-50 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                }`}
                            >
                                {tab.l}
                            </button>
                        ))}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="px-4 py-10 text-center text-xs text-cocoa-500">Tidak ada pelanggan yang cocok dengan pencarian.</div>
                ) : (
                    <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                        {filtered.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => { setSelectedId(c.id); setFeedback(''); }}
                                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-cream-100/70 sm:px-5 sm:py-3.5 dark:hover:bg-zinc-900/60"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="truncate text-xs font-semibold sm:text-sm">{c.name}</span>
                                        <span className="shrink-0 rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                                            {STAGE_LABELS[c.crmStage]}
                                        </span>
                                        {!c.isActive && (
                                            <span className="shrink-0 rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                                                Nonaktif
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-0.5 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                        {c.phone || c.email}
                                    </div>
                                    <div className="mt-0.5 truncate text-[11px] text-cocoa-400 dark:text-zinc-500">
                                        {c.invitationCount} undangan · {c.orderCount} pesanan
                                        {c.crmNote ? ` · ${c.crmNote}` : ''}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                    <div className="text-right">
                                        <div className="text-xs font-semibold tabular-nums sm:text-sm">{formatRupiah(c.totalSpend)}</div>
                                        <div className="text-[10px] text-cocoa-400 dark:text-zinc-500">{c.joinedAt}</div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-cocoa-400" />
                                </div>
                            </button>
                        ))}
                    </div>
                )}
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
                                    <span className="truncate text-sm font-semibold">{selected.name}</span>
                                    <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 text-[10px] font-semibold text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                                        {STAGE_LABELS[selected.crmStage]}
                                    </span>
                                </div>
                                <div className="mt-1 truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                    {selected.email}{selected.phone ? ` · ${selected.phone}` : ''}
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

                        {feedback && (
                            <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                                {feedback}
                            </div>
                        )}

                        <div className="mt-4 space-y-4 text-xs">
                            <div className="grid grid-cols-3 gap-2 border-b border-cream-300 pb-3 text-center dark:border-zinc-800">
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Undangan</div>
                                    <div className="mt-0.5 text-sm font-semibold tabular-nums">
                                        {selected.invitationCount} ({selected.activeInvitationCount} aktif)
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Pesanan</div>
                                    <div className="mt-0.5 text-sm font-semibold tabular-nums">{selected.orderCount}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-cocoa-400">Belanja</div>
                                    <div className="mt-0.5 truncate text-sm font-semibold tabular-nums">{formatRupiah(selected.totalSpend)}</div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {selected.phone && (
                                    <a
                                        href={`https://wa.me/${toWhatsappIntl(selected.phone)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="ui-btn ui-btn-primary ui-btn-sm flex-1"
                                    >
                                        Hubungi WhatsApp
                                    </a>
                                )}
                                <Link href="/admin/chat" className="ui-btn ui-btn-secondary ui-btn-sm flex-1">
                                    Buka Chat Admin
                                </Link>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-medium text-cocoa-500 dark:text-zinc-400">Status Follow-up CRM</label>
                                <select
                                    value={selected.crmStage}
                                    disabled={busyId === selected.id}
                                    onChange={(e) => void saveCrm(selected.id, { crmStage: e.target.value as CrmCustomerRow['crmStage'] })}
                                    className="ui-input ui-select"
                                >
                                    {Object.entries(STAGE_LABELS).map(([k, label]) => (
                                        <option key={k} value={k}>{label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[11px] font-medium text-cocoa-500 dark:text-zinc-400">Catatan Follow-up</label>
                                <textarea
                                    rows={3}
                                    value={notes[selected.id] ?? ''}
                                    onChange={(e) => setNotes((prev) => ({ ...prev, [selected.id]: e.target.value }))}
                                    placeholder="Tulis catatan follow-up atau kebutuhan pelanggan..."
                                    className="ui-input ui-textarea"
                                />
                                <button
                                    type="button"
                                    disabled={busyId === selected.id}
                                    onClick={() => void saveCrm(selected.id, { crmNote: notes[selected.id] ?? '' })}
                                    className="ui-btn ui-btn-primary ui-btn-sm w-full disabled:opacity-60"
                                >
                                    {busyId === selected.id ? 'Menyimpan...' : 'Simpan Catatan'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
