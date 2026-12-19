'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import jsQR from 'jsqr';

export function QrisSettingsClient({
    initialPayload,
    merchantSummary,
}: {
    initialPayload: string;
    merchantSummary: { merchantName: string; merchantCity: string } | null;
}) {
    const router = useRouter();
    const [payload, setPayload] = useState(initialPayload);
    const [status, setStatus] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const decodeImage = (file: File | null) => {
        if (!file) return;
        setErr('');
        setStatus('Membaca gambar QRIS...');
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.drawImage(img, 0, 0);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const decoded = jsQR(imgData.data, imgData.width, imgData.height);
                if (!decoded?.data) {
                    setStatus('');
                    setErr('QRIS tidak terbaca dari gambar. Pastikan gambar jelas atau tempel payload manual.');
                    return;
                }
                setPayload(decoded.data.trim());
                setStatus('Payload QRIS terbaca. Klik Simpan QRIS untuk memvalidasi.');
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setErr('');
        setStatus('');
        try {
            const res = await fetch('/api/admin/qris', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErr(data.error || 'Gagal menyimpan QRIS.');
                return;
            }
            setStatus(data.message);
            router.refresh();
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-5">
            {merchantSummary && (
                <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                    QRIS Aktif: <strong>{merchantSummary.merchantName}</strong> ({merchantSummary.merchantCity})
                </div>
            )}
            {status && <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{status}</div>}
            {err && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-800">{err}</div>}

            <form onSubmit={save} className="ui-card space-y-4 p-6">
                <div>
                    <label className="ui-label">Unggah Gambar QRIS Statis (Auto-Baca)</label>
                    <input type="file" accept="image/*" onChange={(e) => decodeImage(e.target.files?.[0] ?? null)} className="ui-file mt-1.5" />
                </div>
                <div>
                    <label className="ui-label">Payload EMVCo QRIS Statis</label>
                    <textarea value={payload} onChange={(e) => setPayload(e.target.value)} rows={4} required className="ui-input mt-1.5 font-mono text-xs" placeholder="000201010211..." />
                </div>
                <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md">
                    {busy ? 'Menyimpan...' : 'Simpan QRIS Statis'}
                </button>
            </form>
        </div>
    );
}
