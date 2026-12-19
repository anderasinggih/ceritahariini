'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';

interface GuestStoryCardProps {
    slug: string;
    isDemo: boolean;
    guestToken?: string | null;
    guestName: string;
    sessionLabel?: string | null;
}

export function GuestStoryCard({
    slug,
    isDemo,
    guestToken,
    guestName,
    sessionLabel,
}: GuestStoryCardProps) {
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);
    const [sharing, setSharing] = useState(false);
    const [hint, setHint] = useState('');
    const imgRef = useRef<HTMLImageElement | null>(null);

    const imageUrl = useMemo(() => {
        const params = new URLSearchParams();
        params.set('slug', slug);
        if (isDemo) {
            params.set('demo', '1');
        }
        if (guestToken && guestToken.trim() !== '') {
            params.set('g', guestToken.trim());
        } else if (guestName.trim() !== '') {
            params.set('to', guestName.trim());
        }
        if (sessionLabel && sessionLabel.trim() !== '') {
            params.set('s', sessionLabel.trim());
        }
        return `/api/story-card?${params.toString()}`;
    }, [slug, isDemo, guestToken, guestName, sessionLabel]);

    useEffect(() => {
        const el = imgRef.current;
        if (el && el.complete && el.naturalWidth > 0) {
            setLoaded(true);
            setFailed(false);
        }
    }, [imageUrl]);

    const fileName = useMemo(() => {
        const cleanSlug = slug.replace(/[^a-z0-9-]+/gi, '-').toLowerCase() || 'undangan';
        return `story-${cleanSlug}.jpg`;
    }, [slug]);

    const triggerDownload = () => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const handleShare = async () => {
        setSharing(true);
        setHint('');
        try {
            const response = await fetch(imageUrl);
            if (!response.ok) {
                throw new Error('Gagal memuat gambar.');
            }
            const blob = await response.blob();
            const file = new File([blob], fileName, { type: 'image/jpeg' });
            if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file] });
                return;
            }
            triggerDownload();
            setHint('Gambar disimpan. Buka Instagram/WA lalu pilih dari Galeri untuk Story.');
        } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
                return;
            }
            triggerDownload();
            setHint('Gambar disimpan. Unggah lewat Galeri ke Story IG atau WA.');
        } finally {
            setSharing(false);
        }
    };

    return (
        <div className="inv-border space-y-4 rounded-2xl border p-4 text-center">
            <div className="space-y-1">
                <div className="inv-accent-text text-xs font-semibold uppercase tracking-wide">
                    Kartu Story 9:16
                </div>
                <p className="inv-muted text-xs">
                    Bagikan kartu kehadiran ke Story Instagram atau WhatsApp.
                </p>
            </div>

            <div className="relative mx-auto aspect-[9/16] w-full max-w-[240px] overflow-hidden rounded-2xl bg-black/15 shadow-xl">
                {!loaded && !failed && (
                    <div className="flex h-full w-full items-center justify-center">
                        <span className="inv-muted text-xs">Menyiapkan kartu...</span>
                    </div>
                )}
                {failed ? (
                    <div className="flex h-full w-full items-center justify-center px-4">
                        <span className="inv-muted text-xs">Kartu belum bisa dimuat. Coba lagi.</span>
                    </div>
                ) : (
                    <img
                        ref={imgRef}
                        src={imageUrl}
                        alt={`Kartu Story ${guestName}`}
                        onLoad={() => setLoaded(true)}
                        onError={() => {
                            setLoaded(true);
                            setFailed(true);
                        }}
                        className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                    />
                )}
            </div>

            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={handleShare}
                    disabled={sharing || failed}
                    className="inv-accent-btn flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{sharing ? 'Tunggu...' : 'Bagikan'}</span>
                </button>
                <a
                    href={imageUrl}
                    download={fileName}
                    className="inv-border flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-80"
                >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Simpan</span>
                </a>
            </div>

            {hint && <p className="inv-muted text-[11px]">{hint}</p>}
        </div>
    );
}
