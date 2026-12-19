'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Camera, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { slugify } from '@/lib/format';

export interface AdminPhotographerRow {
    id: number;
    name: string;
    slug: string;
    area: string;
    specialty: string;
    priceStartLabel: string;
    bio: string;
    whatsapp: string;
    instagramHandle: string;
    instagramEmbedUrls: string[];
    coverUrl: string | null;
    sortOrder: number;
    isPublished: boolean;
}

export function AdminPhotographersClient({
    photographers,
}: {
    photographers: AdminPhotographerRow[];
}) {
    const router = useRouter();
    const [editingId, setEditingId] = useState<number | null>(null);
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');
    const [slugEdited, setSlugEdited] = useState(false);
    const [area, setArea] = useState('');
    const [specialty, setSpecialty] = useState('');
    const [priceStartLabel, setPriceStartLabel] = useState('');
    const [bio, setBio] = useState('');
    const [whatsapp, setWhatsapp] = useState('');
    const [instagramHandle, setInstagramHandle] = useState('');
    const [embedText, setEmbedText] = useState('');
    const [sortOrder, setSortOrder] = useState('0');
    const [isPublished, setIsPublished] = useState(true);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [clearCover, setClearCover] = useState(false);
    const [search, setSearch] = useState('');
    const [busy, setBusy] = useState(false);
    const [statusMsg, setStatusMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const resetForm = () => {
        setEditingId(null);
        setName('');
        setSlug('');
        setSlugEdited(false);
        setArea('');
        setSpecialty('');
        setPriceStartLabel('');
        setBio('');
        setWhatsapp('');
        setInstagramHandle('');
        setEmbedText('');
        setSortOrder('0');
        setIsPublished(true);
        setCoverFile(null);
        setClearCover(false);
    };

    const startEdit = (row: AdminPhotographerRow) => {
        setEditingId(row.id);
        setName(row.name);
        setSlug(row.slug);
        setSlugEdited(true);
        setArea(row.area);
        setSpecialty(row.specialty);
        setPriceStartLabel(row.priceStartLabel);
        setBio(row.bio);
        setWhatsapp(row.whatsapp);
        setInstagramHandle(row.instagramHandle);
        setEmbedText(row.instagramEmbedUrls.join('\n'));
        setSortOrder(String(row.sortOrder));
        setIsPublished(row.isPublished);
        setCoverFile(null);
        setClearCover(false);
        setStatusMsg('');
        setErrorMsg('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setErrorMsg('');
        setStatusMsg('');
        try {
            const fd = new FormData();
            if (editingId !== null) {
                fd.append('id', String(editingId));
            }
            fd.append('name', name);
            fd.append('slug', slug || slugify(name));
            fd.append('area', area);
            fd.append('specialty', specialty);
            fd.append('priceStartLabel', priceStartLabel);
            fd.append('bio', bio);
            fd.append('whatsapp', whatsapp);
            fd.append('instagramHandle', instagramHandle);
            fd.append('instagramEmbedUrls', embedText);
            fd.append('sortOrder', sortOrder);
            fd.append('isPublished', isPublished ? '1' : '0');
            if (clearCover) {
                fd.append('clearCover', '1');
            }
            if (coverFile) {
                fd.append('cover', coverFile);
            }

            const res = await fetch('/api/admin/photographers', {
                method: editingId !== null ? 'PUT' : 'POST',
                body: fd,
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'Gagal menyimpan fotografer.');
                return;
            }
            setStatusMsg(editingId !== null ? 'Data fotografer diperbarui.' : 'Fotografer berhasil ditambahkan.');
            resetForm();
            router.refresh();
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async (row: AdminPhotographerRow) => {
        if (!window.confirm(`Hapus fotografer ${row.name}?`)) {
            return;
        }
        const res = await fetch(`/api/admin/photographers?id=${row.id}`, { method: 'DELETE' });
        if (!res.ok) {
            setErrorMsg('Gagal menghapus data.');
            return;
        }
        if (editingId === row.id) {
            resetForm();
        }
        setStatusMsg('Fotografer dihapus.');
        router.refresh();
    };

    const filtered = photographers.filter((p) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return p.name.toLowerCase().includes(q) || p.area.toLowerCase().includes(q) || p.specialty.toLowerCase().includes(q);
    });

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
                <form onSubmit={handleSubmit} className="ui-card space-y-3.5 p-5">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold">
                            {editingId !== null ? 'Edit Fotografer' : 'Tambah Fotografer'}
                        </h2>
                        {editingId !== null && (
                            <button type="button" onClick={resetForm} className="cursor-pointer text-xs text-cocoa-500 hover:underline dark:text-zinc-400">
                                Batal
                            </button>
                        )}
                    </div>

                    {errorMsg && <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800 dark:bg-red-950/60 dark:text-red-200">{errorMsg}</div>}
                    {statusMsg && <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">{statusMsg}</div>}

                    <div>
                        <label className="ui-label">Nama Studio / Fotografer</label>
                        <input
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (!slugEdited) {
                                    setSlug(slugify(e.target.value));
                                }
                            }}
                            required
                            placeholder="Misal: Kala Visual"
                            className="ui-input mt-1"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="ui-label">Area / Kota</label>
                            <input value={area} onChange={(e) => setArea(e.target.value)} required placeholder="Bandung" className="ui-input mt-1" />
                        </div>
                        <div>
                            <label className="ui-label">Slug</label>
                            <input
                                value={slug}
                                onChange={(e) => {
                                    setSlug(slugify(e.target.value));
                                    setSlugEdited(e.target.value.trim() !== '');
                                }}
                                placeholder="kala-visual"
                                className="ui-input mt-1"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="ui-label">Spesialis</label>
                            <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Wedding & Prewedding" className="ui-input mt-1" />
                        </div>
                        <div>
                            <label className="ui-label">Kisaran Harga</label>
                            <input value={priceStartLabel} onChange={(e) => setPriceStartLabel(e.target.value)} placeholder="Mulai Rp 1.500.000" className="ui-input mt-1" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="ui-label">WhatsApp (08...)</label>
                            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="081234567890" className="ui-input mt-1" />
                        </div>
                        <div>
                            <label className="ui-label">Instagram</label>
                            <input value={instagramHandle} onChange={(e) => setInstagramHandle(e.target.value)} placeholder="@kalavisual" className="ui-input mt-1" />
                        </div>
                    </div>

                    <div>
                        <label className="ui-label">Deskripsi Singkat</label>
                        <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Gaya foto hangat, candid, dan natural." className="ui-input mt-1 text-xs" />
                    </div>

                    <div>
                        <label className="ui-label">Link Post / Reel Instagram (1 per baris, maks 6)</label>
                        <textarea
                            rows={3}
                            value={embedText}
                            onChange={(e) => setEmbedText(e.target.value)}
                            placeholder="https://www.instagram.com/p/XXXXXXXXX/"
                            className="ui-input mt-1 font-mono text-[11px]"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="ui-label">Foto Sampul</label>
                            <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-xs" />
                        </div>
                        <div>
                            <label className="ui-label">Urutan</label>
                            <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="ui-input mt-1" />
                        </div>
                    </div>

                    {editingId !== null && (
                        <label className="flex items-center gap-2 text-xs text-cocoa-600 dark:text-zinc-400">
                            <input type="checkbox" checked={clearCover} onChange={(e) => setClearCover(e.target.checked)} />
                            <span>Hapus foto sampul saat ini</span>
                        </label>
                    )}

                    <label className="flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                        <span>Tampilkan di halaman publik /fotografer</span>
                    </label>

                    <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md w-full">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>{busy ? 'Menyimpan...' : editingId !== null ? 'Simpan Perubahan' : 'Tambah Fotografer'}</span>
                    </button>
                </form>
            </div>

            <div className="space-y-4 lg:col-span-7">
                <div className="ui-card overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-300 px-5 py-4 dark:border-zinc-800">
                        <div>
                            <h2 className="text-sm font-semibold">Daftar Fotografer ({filtered.length})</h2>
                            <p className="text-[11px] text-cocoa-500 dark:text-zinc-400">Klik baris untuk mengubah data atau embed Instagram.</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau area"
                                className="ui-input w-44 py-1.5 text-xs"
                            />
                            <Link href="/fotografer" target="_blank" className="ui-btn ui-btn-secondary ui-btn-sm shrink-0">
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Lihat</span>
                            </Link>
                        </div>
                    </div>

                    <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                        {filtered.length === 0 ? (
                            <div className="px-5 py-10 text-center text-sm text-cocoa-500">
                                Belum ada fotografer yang ditambahkan.
                            </div>
                        ) : (
                            filtered.map((row) => (
                                <div key={row.id} className="flex items-center gap-3 px-4 py-3 hover:bg-crimson-50/30 dark:hover:bg-zinc-900/50">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(row)}
                                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                                    >
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-crimson-50 text-crimson-700 dark:bg-zinc-800 dark:text-zinc-300">
                                            {row.coverUrl ? (
                                                <img src={row.coverUrl} alt={row.name} className="h-full w-full object-cover" />
                                            ) : (
                                                <Camera className="h-5 w-5" aria-hidden="true" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="truncate text-sm font-semibold">{row.name}</span>
                                                {!row.isPublished && (
                                                    <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-medium text-cocoa-600 dark:bg-zinc-800 dark:text-zinc-400">
                                                        Draf
                                                    </span>
                                                )}
                                            </div>
                                            <div className="truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                                {row.area}{row.specialty ? ` • ${row.specialty}` : ''} • {row.instagramEmbedUrls.length} embed
                                            </div>
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(row)}
                                        aria-label={`Hapus ${row.name}`}
                                        className="shrink-0 cursor-pointer rounded-lg p-2 text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40"
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
