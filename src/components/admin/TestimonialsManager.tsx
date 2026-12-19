'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Item {
    id: number;
    userId: number | null;
    invitationId: number | null;
    authorName: string;
    authorRole: string | null;
    rating: number;
    message: string;
    isPublished: boolean;
    sortOrder: number;
}

export function TestimonialsManager({
    items,
    customers,
    invitations,
}: {
    items: Item[];
    customers: Array<{ id: number; name: string }>;
    invitations: Array<{ id: number; title: string; userId: number }>;
}) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [err, setErr] = useState('');
    const [form, setForm] = useState({
        userId: '',
        invitationId: '',
        authorName: '',
        authorRole: '',
        rating: 5,
        message: '',
        isPublished: true,
        sortOrder: 0,
    });

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusyId(-1);
        setErr('');
        const res = await fetch('/api/admin/testimonials', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...form,
                userId: form.userId ? Number(form.userId) : null,
                invitationId: form.invitationId ? Number(form.invitationId) : null,
                rating: Number(form.rating),
                sortOrder: Number(form.sortOrder),
            }),
        });
        const data = await res.json();
        setBusyId(null);
        if (!res.ok) {
            setErr(data.error || 'Gagal menyimpan ulasan.');
            return;
        }
        setForm({ userId: '', invitationId: '', authorName: '', authorRole: '', rating: 5, message: '', isPublished: true, sortOrder: 0 });
        setOpen(false);
        router.refresh();
    };

    const run = async (id: number, url: string, init?: RequestInit) => {
        setBusyId(id);
        setErr('');
        const res = await fetch(url, init);
        const data = await res.json().catch(() => ({}));
        setBusyId(null);
        if (!res.ok) {
            setErr(data.error || 'Gagal memproses.');
            return;
        }
        router.refresh();
    };

    const filteredInv = form.userId ? invitations.filter((i) => i.userId === Number(form.userId)) : invitations;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-cocoa-500 dark:text-zinc-400">Ulasan yang ditayangkan akan muncul di landing page.</p>
                <button type="button" onClick={() => { setOpen((v) => !v); setErr(''); }} className="ui-btn ui-btn-primary ui-btn-sm">
                    {open ? 'Tutup Form' : 'Tambah Ulasan'}
                </button>
            </div>

            {open && (
                <form onSubmit={create} className="ui-card space-y-3 p-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <select
                            value={form.userId}
                            onChange={(e) => {
                                const userId = e.target.value;
                                const customer = customers.find((c) => String(c.id) === userId);
                                setForm((p) => ({ ...p, userId, invitationId: '', authorName: customer?.name || p.authorName }));
                            }}
                            className="ui-input ui-select"
                        >
                            <option value="">Pilih pelanggan (opsional)</option>
                            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <select value={form.invitationId} onChange={(e) => setForm((p) => ({ ...p, invitationId: e.target.value }))} className="ui-input ui-select">
                            <option value="">Tautkan undangan (opsional)</option>
                            {filteredInv.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
                        </select>
                        <input value={form.authorName} onChange={(e) => setForm((p) => ({ ...p, authorName: e.target.value }))} required placeholder="Nama yang ditampilkan" className="ui-input" />
                        <input value={form.authorRole} onChange={(e) => setForm((p) => ({ ...p, authorRole: e.target.value }))} placeholder="Keterangan (mis. Mempelai, Bandung)" className="ui-input" />
                        <select value={form.rating} onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))} className="ui-input ui-select">
                            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} bintang</option>)}
                        </select>
                        <input type="number" min={0} value={form.sortOrder} onChange={(e) => setForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))} placeholder="Urutan tampil" className="ui-input" />
                    </div>
                    <textarea value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} required rows={4} placeholder="Isi ulasan pelanggan" className="ui-input ui-textarea" />
                    <label className="flex items-center gap-2 text-xs text-cocoa-700 dark:text-zinc-300">
                        <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))} />
                        <span>Tayangkan di landing page</span>
                    </label>
                    {err && <p className="text-xs text-red-600">{err}</p>}
                    <div className="flex items-center gap-2">
                        <button type="submit" disabled={busyId === -1} className="ui-btn ui-btn-primary ui-btn-sm disabled:opacity-60">{busyId === -1 ? 'Menyimpan...' : 'Simpan Ulasan'}</button>
                        <button type="button" onClick={() => setOpen(false)} className="ui-btn ui-btn-secondary ui-btn-sm">Batal</button>
                    </div>
                </form>
            )}

            {err && !open && <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-200">{err}</div>}

            <div className="ui-card divide-y divide-cream-300 dark:divide-zinc-800">
                {items.length === 0 ? (
                    <div className="px-5 py-10 text-center text-sm text-cocoa-500">Belum ada ulasan.</div>
                ) : items.map((item) => (
                    <div key={item.id} className="px-5 py-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="text-sm font-semibold text-cocoa-900 dark:text-zinc-100">{item.authorName}</div>
                                    <div className="text-xs text-amber-500">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</div>
                                </div>
                                {item.authorRole && <div className="text-xs text-cocoa-500 dark:text-zinc-400">{item.authorRole}</div>}
                            </div>
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${item.isPublished ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-cream-200 text-cocoa-600 dark:bg-zinc-800 dark:text-zinc-300'}`}>
                                {item.isPublished ? 'Tayang' : 'Disembunyikan'}
                            </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-cocoa-700 dark:text-zinc-300">{item.message}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button type="button" disabled={busyId === item.id} onClick={() => run(item.id, `/api/admin/testimonials/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'toggle_publish' }) })} className="ui-btn ui-btn-secondary ui-btn-sm disabled:opacity-60">
                                {item.isPublished ? 'Sembunyikan' : 'Tayangkan'}
                            </button>
                            <button type="button" disabled={busyId === item.id} onClick={() => { if (window.confirm('Hapus ulasan ini?')) void run(item.id, `/api/admin/testimonials/${item.id}`, { method: 'DELETE' }); }} className="rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:hover:bg-red-950/30">
                                Hapus
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
