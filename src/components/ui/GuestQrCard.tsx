'use client';

import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { RIBBON_ICON_PATHS, RIBBON_KNOT_INNER, RIBBON_KNOT_OUTER } from '@/lib/brand-logo';

interface GuestQrCardProps {
    token: string;
    guestName: string;
}

export function GuestQrCard({ token, guestName }: GuestQrCardProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        let cancelled = false;

        QRCode.toCanvas(canvas, token, {
            width: 440,
            margin: 2,
            errorCorrectionLevel: 'H',
            color: { dark: '#18181b', light: '#ffffff' },
        })
            .then(() => {
                if (cancelled) {
                    return;
                }
                canvas.removeAttribute('style');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return;
                }
                const box = canvas.width * 0.24;
                const x = (canvas.width - box) / 2;
                const y = (canvas.height - box) / 2;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.roundRect(x, y, box, box, box * 0.24);
                ctx.fill();

                const scale = (box * 0.88) / 512;
                ctx.save();
                ctx.translate(canvas.width / 2 - 256 * scale, canvas.height / 2 - 256 * scale);
                ctx.scale(scale, scale);
                ctx.fillStyle = '#851b2b';
                RIBBON_ICON_PATHS.forEach((d) => ctx.fill(new Path2D(d)));
                ctx.beginPath();
                ctx.arc(RIBBON_KNOT_OUTER.cx, RIBBON_KNOT_OUTER.cy, RIBBON_KNOT_OUTER.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(RIBBON_KNOT_INNER.cx, RIBBON_KNOT_INNER.cy, RIBBON_KNOT_INNER.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [token]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        const link = document.createElement('a');
        link.download = `tiket-${guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    return (
        <div className="border-t inv-border pt-5 text-center">
            <div className="inv-accent-text text-xs font-semibold">Tiket Masuk Digital</div>
            <p className="inv-muted mt-1 text-xs leading-relaxed">
                Tunjukkan kode ini ke penerima tamu saat tiba di lokasi acara.
            </p>
            <div className="mx-auto mt-4 w-fit rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/5">
                <canvas ref={canvasRef} className="h-44 w-44" aria-label="Kode QR check-in" />
            </div>
            <div className="mt-2 text-sm font-semibold">{guestName}</div>
            <div className="inv-muted text-[11px] tabular-nums">Kode {token}</div>
            <button
                type="button"
                onClick={handleDownload}
                className="inv-accent-btn mt-3 rounded-full px-5 py-2 text-xs font-medium"
            >
                Simpan QR
            </button>
        </div>
    );
}
