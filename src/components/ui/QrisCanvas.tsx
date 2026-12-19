'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface QrisCanvasProps {
    payload: string;
    orderCode: string;
}

export function QrisCanvas({ payload, orderCode }: QrisCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [err, setErr] = useState('');

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !payload) {
            return;
        }
        QRCode.toCanvas(canvas, payload, {
            width: 320,
            margin: 2,
            errorCorrectionLevel: 'M',
            color: { dark: '#18181b', light: '#ffffff' },
        })
            .then(() => {
                canvas.removeAttribute('style');
            })
            .catch(() => setErr('Gagal merender kode QRIS.'));
    }, [payload]);

    const download = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        const a = document.createElement('a');
        a.download = `qris-${orderCode}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
    };

    return (
        <div className="flex flex-col items-center">
            {err ? (
                <div className="text-xs text-red-600">{err}</div>
            ) : (
                <>
                    <div className="rounded-2xl bg-white p-3 shadow-md ring-1 ring-black/5">
                        <canvas ref={canvasRef} className="h-60 w-60" />
                    </div>
                    <button
                        type="button"
                        onClick={download}
                        className="ui-btn ui-btn-secondary ui-btn-sm mt-3"
                    >
                        Unduh QRIS
                    </button>
                </>
            )}
        </div>
    );
}
