'use client';

import { useEffect, useRef, useState } from 'react';
import type { InvitationGalleryView } from '@/lib/demo-content';

export type SlideTransitionMode = 'fade' | 'zoom' | 'pan_left' | 'pan_right';

interface SlidePhotoBackdropProps {
    photos: string[];
    scrimClass: string;
    transitionStyle?: SlideTransitionMode;
    depthClass?: string;
    featherTop?: boolean;
    featherBottom?: boolean;
    intervalMs?: number;
}

const MOTION_CLASS: Record<SlideTransitionMode, string> = {
    fade: 'slide-bg-fade',
    zoom: 'slide-bg-zoom',
    pan_left: 'slide-bg-pan-left',
    pan_right: 'slide-bg-pan-right',
};

export function SlidePhotoBackdrop({
    photos,
    scrimClass,
    transitionStyle = 'zoom',
    depthClass = '',
    featherTop = true,
    featherBottom = true,
    intervalMs = 5200,
}: SlidePhotoBackdropProps) {
    const [activeIdx, setActiveIdx] = useState(0);
    const [inView, setInView] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const total = photos.length;

    useEffect(() => {
        const el = containerRef.current;
        if (!el || total <= 1) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                setInView(entries.some((entry) => entry.isIntersecting));
            },
            { rootMargin: '200px 0px' },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [total]);

    useEffect(() => {
        if (total <= 1 || !inView) {
            return;
        }
        const id = window.setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % total);
        }, intervalMs);
        return () => window.clearInterval(id);
    }, [inView, intervalMs, total]);

    if (total === 0) {
        return null;
    }

    const safeIdx = activeIdx % total;
    const motionClass = MOTION_CLASS[transitionStyle] ?? 'slide-bg-zoom';
    const featherClass =
        featherTop && featherBottom
            ? 'inv-slide-feather-both'
            : featherTop
                ? 'inv-slide-feather-top'
                : featherBottom
                    ? 'inv-slide-feather-bottom'
                    : '';

    return (
        <>
            <div ref={containerRef} className={`pointer-events-none absolute inset-0 overflow-hidden ${depthClass} ${featherClass}`} aria-hidden="true">
                {photos.map((src, idx) => {
                    const isActive = idx === safeIdx;
                    return (
                        <img
                            key={`${src}-${idx}`}
                            src={src}
                            alt=""
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            className={`inv-slide-photo-layer ${motionClass} ${isActive ? 'inv-slide-photo-active' : 'inv-slide-photo-idle'}`}
                        />
                    );
                })}
            </div>
            <div className={scrimClass} />
        </>
    );
}

interface GallerySlideshowProps {
    photos: InvitationGalleryView[];
    layoutStyle: string;
    onOpenLightbox: (url: string) => void;
}

export function GallerySlideshow({ photos, layoutStyle, onOpenLightbox }: GallerySlideshowProps) {
    const [activeIdx, setActiveIdx] = useState(0);
    const [paused, setPaused] = useState(false);
    const total = photos.length;

    useEffect(() => {
        if (total <= 1 || paused) {
            return;
        }
        const id = window.setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % total);
        }, 3800);
        return () => window.clearInterval(id);
    }, [paused, total]);

    if (total === 0) {
        return null;
    }

    const safeIdx = activeIdx % total;
    const current = photos[safeIdx];

    return (
        <div className="space-y-4">
            <div
                className="relative overflow-hidden rounded-2xl bg-black/90 shadow-xl"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
            >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                    {photos.map((photo, idx) => {
                        const isActive = idx === safeIdx;
                        const motion = idx % 2 === 0 ? 'slide-bg-zoom' : 'slide-bg-pan-left';
                        return (
                            <button
                                key={photo.id}
                                type="button"
                                onClick={() => onOpenLightbox(photo.imagePath)}
                                aria-label={`Perbesar foto ${idx + 1}`}
                                className={`gallery-stage-item ${motion} ${isActive ? 'gallery-stage-active' : 'gallery-stage-idle'}`}
                            >
                                <img
                                    src={photo.imagePath}
                                    alt={photo.caption || `Foto ${idx + 1}`}
                                    loading={idx === 0 ? 'eager' : 'lazy'}
                                    className="h-full w-full object-cover"
                                />
                            </button>
                        );
                    })}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 pt-12 pb-3.5 text-left text-white">
                        <div className="flex items-end justify-between gap-3">
                            <div className="min-w-0">
                                <div className="text-[10px] font-medium text-white/75 tabular-nums">
                                    Foto {safeIdx + 1} dari {total}
                                </div>
                                {current?.caption && (
                                    <div className="truncate text-xs font-semibold">{current.caption}</div>
                                )}
                            </div>
                            {total > 1 && (
                                <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setActiveIdx((prev) => (prev - 1 + total) % total)}
                                        aria-label="Foto sebelumnya"
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75"
                                    >
                                        ←
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveIdx((prev) => (prev + 1) % total)}
                                        aria-label="Foto berikutnya"
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75"
                                    >
                                        →
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {total > 1 && (
                <div className="grid grid-cols-3 gap-2.5">
                    {photos.map((photo, pIdx) => (
                        <button
                            key={photo.id}
                            type="button"
                            onClick={() => {
                                setActiveIdx(pIdx);
                                onOpenLightbox(photo.imagePath);
                            }}
                            className={`overflow-hidden text-left transition ${
                                layoutStyle === 'boarding_pass'
                                    ? `polaroid-card ${pIdx % 2 === 0 ? 'polaroid-tilt-l' : 'polaroid-tilt-r'}`
                                    : 'rounded-xl shadow-sm'
                            } ${pIdx === safeIdx ? 'ring-2 ring-crimson-600' : 'opacity-85 hover:opacity-100'}`}
                        >
                            <img src={photo.imagePath} alt={photo.caption || 'Foto galeri'} loading="lazy" className="aspect-square w-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
