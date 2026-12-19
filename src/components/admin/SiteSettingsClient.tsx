'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface SettingItem {
    settingKey: string;
    settingGroup: string;
    label: string;
    value: string;
    valueType: 'string' | 'text' | 'integer' | 'boolean';
}

const GROUP_LABELS: Record<string, string> = {
    branding: 'Brand',
    landing: 'Halaman Depan',
    contact: 'Kontak',
    footer: 'Footer',
    social: 'Media Sosial',
    checkout: 'Pembayaran',
    invitation: 'Undangan',
};

const GROUP_ORDER = ['branding', 'landing', 'contact', 'footer', 'social', 'checkout', 'invitation'];

const HINTS: Record<string, string> = {
    admin_whatsapp: 'Nomor tujuan tombol WhatsApp di footer. Format 08...',
    contact_whatsapp_message: 'Teks awal saat pengunjung membuka chat WhatsApp.',
    footer_menu_links: 'Satu tautan per baris, format: Nama | alamat. Contoh: Tema | /#tema',
    footer_copyright: 'Gunakan {year} untuk tahun otomatis dan {site_name} untuk nama brand.',
    office_maps_url: 'Tempel link Google Maps agar muncul tombol Lihat di peta.',
    social_instagram: 'Isi username atau link lengkap. Kosongkan jika tidak dipakai.',
    social_tiktok: 'Isi username atau link lengkap. Kosongkan jika tidak dipakai.',
    social_youtube: 'Isi username atau link lengkap. Kosongkan jika tidak dipakai.',
    wa_share_template: 'Template pesan kirim undangan. Gunakan {guest_name}, {invitation_title}, {invitation_url}.',
};

function formatSettingValue(key: string, value: string): string {
    if (key === 'footer_menu_links') {
        try {
            const arr = JSON.parse(value);
            if (Array.isArray(arr)) {
                return arr.map((x: { label?: string; href?: string }) => `${x?.label || ''} | ${x?.href || ''}`).join('\n');
            }
        } catch {
            return value;
        }
    }
    return value;
}

function normalizeSettingValue(key: string, value: string): string {
    if (key === 'footer_menu_links') {
        const rows = value
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const [label, ...rest] = line.split('|');
                return { label: (label || '').trim(), href: rest.join('|').trim() };
            })
            .filter((row) => row.label && row.href);
        return JSON.stringify(rows);
    }
    return value;
}

export function SiteSettingsClient({
    items,
    musicTracks,
    activeGroup,
}: {
    items: SettingItem[];
    musicTracks: Array<{ id: number; title: string; artist: string | null }>;
    activeGroup: string;
}) {
    const router = useRouter();
    const [rows, setRows] = useState<SettingItem[]>(
        items.map((i) => ({ ...i, value: formatSettingValue(i.settingKey, i.value) })),
    );
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

    const setValue = (key: string, value: string) => {
        setRows((prev) => prev.map((r) => (r.settingKey === key ? { ...r, value } : r)));
    };

    const grouped = GROUP_ORDER.map((g) => ({
        key: g,
        label: GROUP_LABELS[g] || g,
        items: rows.filter((r) => r.settingGroup === g),
    })).filter((g) => g.items.length > 0);

    const current = grouped.find((g) => g.key === activeGroup) || grouped[0];

    const save = async () => {
        if (!current) return;
        setBusy(true);
        setMsg('');
        setErr('');
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: current.items.map((r) => ({
                        setting_key: r.settingKey,
                        setting_value: normalizeSettingValue(r.settingKey, r.value),
                    })),
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal menyimpan.');
                return;
            }
            setMsg('Perubahan disimpan.');
            router.refresh();
        } finally {
            setBusy(false);
        }
    };

    if (!current) {
        return <div className="ui-card p-6 text-sm text-cocoa-500">Belum ada pengaturan.</div>;
    }

    return (
        <div className="space-y-5">
            <div className="ui-card p-2">
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                    {grouped.map((g) => (
                        <Link
                            key={g.key}
                            href={`/admin/settings/${g.key}`}
                            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                                current.key === g.key
                                    ? 'bg-crimson-700 text-white shadow-sm'
                                    : 'text-cocoa-600 hover:bg-crimson-50 hover:text-crimson-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {g.label}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="ui-card overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-300 px-5 py-4 dark:border-zinc-800">
                    <div>
                        <h2 className="text-sm font-semibold">{current.label}</h2>
                        <p className="mt-1 text-xs text-cocoa-500 dark:text-zinc-400">Atur bagian ini saja agar perubahan tetap fokus dan rapi.</p>
                    </div>
                    <button type="button" onClick={save} disabled={busy} className="ui-btn ui-btn-primary ui-btn-sm disabled:opacity-60">
                        {busy ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>

                <div className="space-y-4 px-5 py-5">
                    {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">{msg}</div>}
                    {err && <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-200">{err}</div>}

                    {current.items.map((row) => (
                        <label key={row.settingKey} className="block">
                            <span className="mb-1.5 block text-xs font-medium text-cocoa-800 dark:text-zinc-200">{row.label}</span>
                            {row.valueType === 'boolean' ? (
                                <select value={row.value} onChange={(e) => setValue(row.settingKey, e.target.value)} className="ui-input ui-select">
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>
                            ) : row.valueType === 'text' ? (
                                <textarea
                                    value={row.value}
                                    onChange={(e) => setValue(row.settingKey, e.target.value)}
                                    rows={row.settingKey === 'footer_menu_links' ? 4 : 3}
                                    className="ui-input ui-textarea"
                                />
                            ) : row.settingKey === 'default_music_track_id' ? (
                                <select value={row.value} onChange={(e) => setValue(row.settingKey, e.target.value)} className="ui-input ui-select">
                                    <option value="">Tanpa musik bawaan</option>
                                    {musicTracks.map((m) => (
                                        <option key={m.id} value={String(m.id)}>
                                            {m.title}
                                            {m.artist ? ` - ${m.artist}` : ''}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type={row.valueType === 'integer' ? 'number' : 'text'}
                                    value={row.value}
                                    onChange={(e) => setValue(row.settingKey, e.target.value)}
                                    className="ui-input"
                                />
                            )}
                            {HINTS[row.settingKey] && (
                                <span className="mt-1.5 block text-[11px] leading-relaxed text-cocoa-500 dark:text-zinc-400">{HINTS[row.settingKey]}</span>
                            )}
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
