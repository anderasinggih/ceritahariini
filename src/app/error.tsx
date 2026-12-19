'use client';

import { useEffect } from 'react';

export default function AppError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        if (error?.name === 'ChunkLoadError' || /Loading chunk/i.test(error?.message || '')) {
            window.location.reload();
        }
    }, [error]);

    return (
        <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-white px-6 text-center text-cocoa-900">
            <h1 className="text-xl font-semibold tracking-tight">Halaman perlu dimuat ulang</h1>
            <p className="mt-2 max-w-sm text-sm text-cocoa-600">
                Ada pembaruan tampilan atau gangguan koneksi sementara. Tekan tombol di bawah untuk melanjutkan.
            </p>
            <div className="mt-5 flex gap-2.5">
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="rounded-full bg-crimson-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-crimson-800"
                >
                    Muat Ulang
                </button>
                <button
                    type="button"
                    onClick={() => reset()}
                    className="rounded-full border border-cream-300 bg-white px-5 py-2.5 text-sm font-semibold text-cocoa-800 hover:bg-crimson-50"
                >
                    Coba Lagi
                </button>
            </div>
        </div>
    );
}
