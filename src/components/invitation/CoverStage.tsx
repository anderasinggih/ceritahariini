'use client';

import { useEffect, useRef, useState } from 'react';
import type { PublicInvitationViewModel } from '@/lib/demo-content';
import { Ribbon } from '@/components/ui/Ribbon';

interface CoverStageProps {
    data: PublicInvitationViewModel;
    coverHeading: string;
    coverSubheading: string;
    coverBody: string;
    eventYear: string;
    opened: boolean;
    envStage: number;
    onOpen: () => void;
}

function CoverMedia({
    url,
    video,
    alt,
    className,
}: {
    url: string | null;
    video: string | null;
    alt: string;
    className: string;
}) {
    if (video) {
        return (
            <video autoPlay muted loop playsInline className={className}>
                <source src={video} />
            </video>
        );
    }
    if (url) {
        return <img src={url} alt={alt} className={className} />;
    }
    return null;
}

export function CoverStage({
    data,
    coverHeading,
    coverSubheading,
    coverBody,
    eventYear,
    opened,
    envStage,
    onOpen,
}: CoverStageProps) {
    const { layoutStyle, openingVariant, ribbonVariant, coverLayout } = data.theme;
    const { coverUrl, coverVideoUrl, guestName, eventTypeName } = data;
    const [pbStep, setPbStep] = useState<'idle' | 'c3' | 'c2' | 'c1' | 'flash' | 'printed'>('idle');

    const triggerPhotobooth = () => {
        if (opened || pbStep !== 'idle') {
            return;
        }
        setPbStep('c3');
        window.setTimeout(() => setPbStep('c2'), 180);
        window.setTimeout(() => setPbStep('c1'), 360);
        window.setTimeout(() => setPbStep('flash'), 540);
        window.setTimeout(() => setPbStep('printed'), 720);
        window.setTimeout(() => onOpen(), 1180);
    };

    const ticketTopRef = useRef<HTMLDivElement | null>(null);
    const stubRef = useRef<HTMLDivElement | null>(null);
    const ripRef = useRef<HTMLSpanElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const handleRef = useRef<HTMLButtonElement | null>(null);
    const labelRef = useRef<HTMLSpanElement | null>(null);
    const tearState = useRef<{
        anims: Animation[];
        ready: boolean;
        dragging: boolean;
        moved: boolean;
        startX: number;
        base: number;
        max: number;
        done: boolean;
    }>({ anims: [], ready: false, dragging: false, moved: false, startX: 0, base: 0, max: 1, done: false });

    useEffect(() => {
        if (!opened) {
            setPbStep('idle');
            const st = tearState.current;
            st.done = false;
            st.dragging = false;
            st.anims.forEach((a) => {
                a.pause();
                a.currentTime = 0;
            });
        }
    }, [opened]);

    const setupTear = () => {
        const st = tearState.current;
        if (st.ready || !stubRef.current || !trackRef.current || !handleRef.current || !ripRef.current || !labelRef.current || !ticketTopRef.current) {
            return;
        }
        st.max = Math.max(1, trackRef.current.clientWidth - handleRef.current.offsetWidth - 8);
        const make = (el: HTMLElement, frames: Keyframe[]) => {
            const anim = el.animate(frames, { duration: 1000, fill: 'both', easing: 'linear' });
            anim.pause();
            anim.currentTime = 0;
            return anim;
        };
        st.anims = [
            make(handleRef.current, [{ transform: 'translateX(0px)' }, { transform: `translateX(${st.max}px)` }]),
            make(ripRef.current, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }]),
            make(labelRef.current, [{ opacity: 1, offset: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 0, offset: 1 }]),
            make(stubRef.current, [
                { transform: 'translateY(0px) rotate(0deg)', opacity: 1, offset: 0 },
                { transform: 'translateY(0px) rotate(0deg)', opacity: 1, offset: 0.4 },
                { transform: 'translateY(52px) rotate(-5deg)', opacity: 0.3, offset: 1 },
            ]),
            make(ticketTopRef.current, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-12px)' }]),
        ];
        st.ready = true;
    };

    const getTearProgress = () => {
        const st = tearState.current;
        return st.anims.length > 0 ? Number(st.anims[0].currentTime || 0) / 1000 : 0;
    };

    const setTearProgress = (val: number) => {
        const clamped = Math.min(1, Math.max(0, val));
        tearState.current.anims.forEach((a) => {
            a.currentTime = clamped * 1000;
        });
    };

    const completeTear = () => {
        const st = tearState.current;
        if (st.done || opened) {
            return;
        }
        setupTear();
        if (!st.ready) {
            onOpen();
            return;
        }
        st.done = true;
        const remaining = (1 - getTearProgress()) * 1000;
        st.anims.forEach((a) => {
            a.playbackRate = 1;
            a.play();
        });
        window.setTimeout(() => onOpen(), Math.max(120, remaining));
    };

    if (layoutStyle === 'boarding_pass') {
        return (
            <>
                {coverUrl && (
                    <>
                        <img src={coverUrl} alt="" aria-hidden="true" className="inv-slide-photo-bg" />
                        <div className="inv-slide-photo-scrim-light" />
                    </>
                )}
                <div className="relative z-10 flex flex-1 flex-col justify-center px-5 py-10">
                    <div className="ticket-card">
                        <div ref={ticketTopRef} className="ticket-top-half">
                            <div className="bg-crimson-700 px-5 py-3.5 text-white">
                                <div className="flex items-center justify-between text-xs font-medium">
                                    <span>Boarding Pass</span>
                                    <span>{eventTypeName}</span>
                                </div>
                            </div>

                            <div className="space-y-4 p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="inv-muted text-[11px]">Dari</div>
                                        <div className="text-2xl font-bold tracking-tight">CINTA</div>
                                    </div>
                                    <div className="plane-route-track">
                                        <div className="plane-route-line" />
                                        <span className={`plane-icon-fly ${envStage >= 1 ? 'plane-icon-takeoff' : ''}`}>
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                                            </svg>
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <div className="inv-muted text-[11px]">Tujuan</div>
                                        <div className="text-2xl font-bold tracking-tight">SAH</div>
                                    </div>
                                </div>

                                {coverUrl && (
                                    <div className="overflow-hidden rounded-xl">
                                        <img src={coverUrl} alt={data.title} className="h-44 w-full object-cover" />
                                    </div>
                                )}

                                <div>
                                    <div className="inv-muted text-[11px]">Acara</div>
                                    <h1 className="text-2xl font-bold tracking-tight">{coverHeading}</h1>
                                    {coverSubheading && <p className="inv-muted mt-0.5 text-xs">{coverSubheading}</p>}
                                </div>

                                <div className="inv-tint grid grid-cols-2 gap-3 rounded-xl p-3 text-xs">
                                    <div>
                                        <div className="inv-muted text-[10px]">Nama Tamu</div>
                                        <div className="mt-0.5 font-semibold">{guestName || 'Tamu Undangan'}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="inv-muted text-[10px]">Akses</div>
                                        <div className="inv-accent-text mt-0.5 font-semibold">Tamu Spesial</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div ref={stubRef} className="ticket-stub-half ticket-tear px-5 py-4">
                            <span ref={ripRef} className="ticket-rip" />
                            <div className="ticket-barcode" />
                            <div className="mt-4">
                                {!opened ? (
                                    <div ref={trackRef} className="ticket-swipe-track">
                                        <span ref={labelRef} className="ticket-swipe-label">
                                            Geser ke kanan untuk menyobek tiket
                                        </span>
                                        <button
                                            ref={handleRef}
                                            type="button"
                                            aria-label="Geser ke kanan untuk menyobek tiket"
                                            className="ticket-swipe-handle"
                                            onPointerDown={(e) => {
                                                const st = tearState.current;
                                                if (opened || st.done) return;
                                                setupTear();
                                                if (!st.ready) return;
                                                st.anims.forEach((a) => a.pause());
                                                st.dragging = true;
                                                st.moved = false;
                                                st.startX = e.clientX;
                                                st.base = getTearProgress();
                                                e.currentTarget.setPointerCapture(e.pointerId);
                                            }}
                                            onPointerMove={(e) => {
                                                const st = tearState.current;
                                                if (!st.dragging) return;
                                                const dx = e.clientX - st.startX;
                                                if (Math.abs(dx) > 3) st.moved = true;
                                                setTearProgress(st.base + dx / st.max);
                                            }}
                                            onPointerUp={(e) => {
                                                const st = tearState.current;
                                                if (!st.dragging) return;
                                                st.dragging = false;
                                                try {
                                                    e.currentTarget.releasePointerCapture(e.pointerId);
                                                } catch {
                                                    st.dragging = false;
                                                }
                                                if (!st.moved || getTearProgress() >= 0.78) {
                                                    completeTear();
                                                    return;
                                                }
                                                st.anims.forEach((a) => {
                                                    a.playbackRate = -1.8;
                                                    a.play();
                                                });
                                            }}
                                            onPointerCancel={() => {
                                                const st = tearState.current;
                                                if (!st.dragging) return;
                                                st.dragging = false;
                                                st.anims.forEach((a) => {
                                                    a.playbackRate = -1.8;
                                                    a.play();
                                                });
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    completeTear();
                                                }
                                            }}
                                        >
                                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                                            </svg>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="inv-muted text-center text-xs">Geser ke bawah untuk jadwal</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    if (layoutStyle === 'stage_3d') {
        const satLeft = data.slidePhotoPool[1] || coverUrl;
        const satRight = data.slidePhotoPool[2] || coverUrl;
        return (
            <div className="stage3d-cover-stage relative z-10 flex flex-1 flex-col justify-between overflow-hidden px-5 py-9 text-white">
                <div className="stage3d-floor-grid" aria-hidden="true" />
                <div className="relative z-10 flex items-center justify-between text-[11px] font-medium text-white/75">
                    <span>{eventTypeName}</span>
                    <span className="tabular-nums">{eventYear}</span>
                </div>

                <div className={`stage3d-world my-auto py-4 ${envStage >= 1 ? 'stage3d-world-open' : ''}`}>
                    <div className="stage3d-monolith-rig">
                        {satLeft && (
                            <div className="stage3d-sat stage3d-sat-left" aria-hidden="true">
                                <img src={satLeft} alt="" className="h-full w-full object-cover" />
                            </div>
                        )}
                        {satRight && (
                            <div className="stage3d-sat stage3d-sat-right" aria-hidden="true">
                                <img src={satRight} alt="" className="h-full w-full object-cover" />
                            </div>
                        )}

                        <div className="stage3d-slab">
                            <span className="stage3d-slab-depth stage3d-slab-d1" aria-hidden="true" />
                            <span className="stage3d-slab-depth stage3d-slab-d2" aria-hidden="true" />
                            <span className="stage3d-slab-depth stage3d-slab-d3" aria-hidden="true" />
                            <div className="stage3d-slab-face">
                                <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-full w-full object-cover" />
                                <div className="inv-cover-scrim absolute inset-0" />
                            </div>
                        </div>

                        <div className="stage3d-plaque">
                            <h1 className="text-3xl font-bold leading-tight tracking-tight">{coverHeading}</h1>
                            {coverSubheading && <p className="mt-1 text-[11px] text-white/80">{coverSubheading}</p>}
                            {guestName && (
                                <div className="mt-3 rounded-xl bg-white/95 px-3.5 py-2 text-[#18181b] shadow-xl">
                                    <div className="text-[9px] text-[#71717a]">Kepada Yth.</div>
                                    <div className="text-xs font-semibold">{guestName}</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-center">
                    {!opened ? (
                        <button type="button" onClick={onOpen} className="ui-mech-btn ui-mech-shutter w-full">
                            <span className="ui-mech-top w-full py-3 text-sm font-semibold">Masuk Ruang 3D</span>
                        </button>
                    ) : (
                        <div className="text-xs text-white/70">Gulir untuk menjelajahi ruang 3D</div>
                    )}
                </div>
            </div>
        );
    }

    if (layoutStyle === 'velocity_3d') {
        const bgPhoto = data.slidePhotoPool[1] || coverUrl;
        return (
            <div className="vel3d-cover-stage relative z-10 flex flex-1 flex-col justify-between overflow-hidden px-5 py-9 text-white">
                {bgPhoto && (
                    <img src={bgPhoto} alt="" aria-hidden="true" className="vel3d-cover-bg" />
                )}
                <div className="vel3d-cover-vignette" aria-hidden="true" />

                <div className="relative z-10 flex items-center justify-between text-[11px] font-medium text-white/85">
                    <span className="rounded-full bg-black/50 px-3 py-1">{eventTypeName}</span>
                    <span className="tabular-nums">{eventYear}</span>
                </div>

                <div className={`vel3d-cover-rig my-auto py-3 ${envStage >= 1 ? 'vel3d-cover-launch' : ''}`}>
                    <div className="vel3d-cover-slab">
                        <span className="vel3d-slab-rim" aria-hidden="true" />
                        <div className="vel3d-slab-media">
                            <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-full w-full object-cover" />
                            <div className="inv-cover-scrim absolute inset-0" />
                        </div>
                        <div className="vel3d-cover-float">
                            <h1 className="text-4xl font-bold leading-[1.02] tracking-tight">{coverHeading}</h1>
                            {coverSubheading && <p className="mt-1.5 text-xs text-white/85">{coverSubheading}</p>}
                            {guestName && (
                                <div className="mt-4 rounded-xl bg-white/95 px-4 py-2.5 text-[#18181b] shadow-2xl">
                                    <div className="text-[10px] text-[#71717a]">Kepada Yth.</div>
                                    <div className="text-sm font-semibold">{guestName}</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-center">
                    {!opened ? (
                        <button type="button" onClick={onOpen} className="vel3d-cta-btn w-full rounded-full py-3.5 text-sm font-semibold">
                            Mulai Perjalanan
                        </button>
                    ) : (
                        <div className="text-xs text-white/75">Gulir ke bawah — kamera 3D aktif</div>
                    )}
                </div>
            </div>
        );
    }

    if (layoutStyle === 'photobooth') {
        const secondPhoto = data.slidePhotoPool[1] || coverUrl;
        const countDigit = pbStep === 'c3' ? '3' : pbStep === 'c2' ? '2' : pbStep === 'c1' ? '1' : null;
        return (
            <div className="relative z-10 flex flex-1 flex-col justify-between px-5 py-8">
                {pbStep === 'flash' && <div className="pb-flash-overlay" aria-hidden="true" />}

                <div className="pb-booth-header flex items-center justify-between px-3.5 py-2.5 text-[11px] font-semibold">
                    <div className="flex items-center gap-2">
                        <span className="pb-rec-dot" />
                        <span>PHOTOBOOTH</span>
                    </div>
                    <span className="tabular-nums opacity-75">4 POSE • {eventYear}</span>
                </div>

                <div className="my-auto py-4">
                    <div className="pb-viewfinder">
                        <span className="pb-vf-corner pb-vf-tl" />
                        <span className="pb-vf-corner pb-vf-tr" />
                        <span className="pb-vf-corner pb-vf-bl" />
                        <span className="pb-vf-corner pb-vf-br" />
                        <div className="pb-vf-badge">{eventTypeName}</div>
                        <div className="aspect-[4/4.3] w-full overflow-hidden bg-black">
                            <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="photo-tone-photobooth h-full w-full object-cover" />
                        </div>
                        {countDigit && (
                            <div className="pb-countdown-pop" aria-live="polite">
                                {countDigit}
                            </div>
                        )}
                        <div className="pb-vf-footer">
                            <h1 className="text-2xl font-bold tracking-tight text-white">{coverHeading}</h1>
                            {coverSubheading && <p className="mt-0.5 text-[11px] text-white/85">{coverSubheading}</p>}
                        </div>
                    </div>

                    <div className="pb-print-slot mt-4">
                        <div className="pb-slot-lip" />
                        <div className={`pb-eject-card ${pbStep === 'printed' || opened ? 'pb-eject-card-out' : ''}`}>
                            <div className="grid grid-cols-2 gap-1.5">
                                {coverUrl && (
                                    <img
                                        src={coverUrl}
                                        alt=""
                                        className={`h-16 w-full object-cover ${pbStep === 'printed' ? 'pb-develop-img' : ''}`}
                                    />
                                )}
                                {secondPhoto && (
                                    <img
                                        src={secondPhoto}
                                        alt=""
                                        className={`h-16 w-full object-cover ${pbStep === 'printed' ? 'pb-develop-img' : ''}`}
                                    />
                                )}
                            </div>
                            <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-[#18181b]">
                                <span className="truncate">Untuk: {guestName || 'Tamu Spesial'}</span>
                                <span className="shrink-0 tabular-nums opacity-60">CH-{eventYear}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-2 text-center">
                    {!opened ? (
                        <button type="button" onClick={triggerPhotobooth} className="ui-mech-btn ui-mech-shutter w-full">
                            <span className="ui-mech-top inline-flex w-full items-center justify-center gap-2 py-3 text-sm font-semibold">
                                <span className="pb-shutter-ring" />
                                <span>{pbStep === 'idle' ? 'Ambil Foto & Buka Undangan' : 'Mencetak Strip Foto...'}</span>
                            </span>
                        </button>
                    ) : (
                        <div className="inv-muted text-xs">Strip foto tercetak — gulir ke bawah</div>
                    )}
                </div>
            </div>
        );
    }

    if (layoutStyle === 'newspaper') {
        const leadStory =
            coverBody ||
            'Keluarga besar dari kedua mempelai resmi menyampaikan kabar bahagia ini kepada seluruh kerabat, sahabat, dan kolega dekat.';
        return (
            <div className="relative z-10 flex flex-1 flex-col justify-between px-5 py-6">
                <div>
                    <div className="grid grid-cols-3 border-y border-black py-1 text-[9px] font-semibold uppercase tracking-wide">
                        <span>Edisi Khusus</span>
                        <span className="text-center">Harga: Doa Restu</span>
                        <span className="text-right tabular-nums">No. 01/{eventYear}</span>
                    </div>

                    <div className="news-masthead my-2.5 py-2 text-center">
                        <div className="text-[10px] font-medium uppercase tracking-widest">Harian Kabar Bahagia</div>
                        <div className="mt-0.5 text-2xl font-bold leading-none tracking-tight uppercase">Cerita Hari Ini</div>
                    </div>

                    <div className="flex items-center justify-between border-b border-black pb-1.5 text-[10px] font-medium">
                        <span>{eventTypeName}</span>
                        <span>{coverSubheading || `Edisi ${eventYear}`}</span>
                    </div>

                    <div className="mt-3 text-center">
                        <div className="inline-block bg-black px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Berita Utama Hari Ini
                        </div>
                        <h1 className="mt-1.5 text-3xl font-bold leading-[1.06] tracking-tight uppercase">{coverHeading}</h1>
                        <p className="inv-muted mt-1 text-[11px] font-medium">
                            Keluarga Besar Resmi Mengundang Kehadiran &amp; Doa Restu
                        </p>
                    </div>

                    <figure className="mt-3 border border-black bg-white p-1.5">
                        <div className="overflow-hidden">
                            <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="photo-tone-mono h-48 w-full object-cover" />
                        </div>
                        <figcaption className="inv-muted mt-1 flex items-center justify-between text-[9px]">
                            <span>Gbr. 01 — Potret sampul {coverHeading}</span>
                            <span>Dok. Keluarga</span>
                        </figcaption>
                    </figure>

                    <div className="news-columns-2 mt-3 border-t border-black pt-2.5 text-left text-[11px] leading-relaxed">
                        <p className="news-dropcap">{leadStory}</p>
                        <p className="mt-1.5">
                            Seluruh rangkaian acara, alamat lengkap lokasi, galeri foto, serta kolom ucapan dapat dibaca pada halaman berikutnya.
                        </p>
                    </div>

                    {guestName && (
                        <div className="mt-3 flex items-center justify-between border-2 border-black bg-white px-3.5 py-2 text-xs">
                            <span className="inv-muted text-[10px] font-semibold uppercase">Kepada Yth.</span>
                            <strong className="truncate pl-2 font-bold">{guestName}</strong>
                        </div>
                    )}
                </div>

                <div className="pt-4 text-center">
                    {!opened ? (
                        <button type="button" onClick={onOpen} className="ui-news-btn w-full py-3 text-xs font-bold uppercase tracking-wider">
                            Baca Edisi Lengkap →
                        </button>
                    ) : (
                        <div className="inv-muted text-[11px] font-medium">Gulir ke bawah untuk membaca halaman selanjutnya</div>
                    )}
                </div>
            </div>
        );
    }

    const coverLayerClass = !opened
        ? 'pointer-events-none fixed inset-y-0 right-0 left-0 z-0 mx-auto max-w-[440px] overflow-hidden'
        : 'pointer-events-none absolute inset-0 z-0 overflow-hidden';

    if (layoutStyle === 'netflix') {
        const reel = data.slidePhotoPool.length > 0
            ? data.slidePhotoPool
            : coverUrl
              ? [coverUrl]
              : [];
        const netflixCoverClass = !opened
            ? `${coverLayerClass} inv-netflix-cover inv-netflix-cover-fixed`
            : `${coverLayerClass} inv-netflix-cover`;
        return (
            <>
                <div className={netflixCoverClass}>
                    {coverVideoUrl ? (
                        <video autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover">
                            <source src={coverVideoUrl} />
                        </video>
                    ) : reel.length === 1 ? (
                        <img src={reel[0]} alt="" aria-hidden="true" className="cinema-reel-single" />
                    ) : reel.length === 2 ? (
                        <>
                            <img src={reel[0]} alt="" aria-hidden="true" className="cinema-reel-duo cinema-reel-duo-1" />
                            <img src={reel[1]} alt="" aria-hidden="true" className="cinema-reel-duo cinema-reel-duo-2" />
                        </>
                    ) : (
                        <>
                            {reel[0] && <img src={reel[0]} alt="" aria-hidden="true" className="cinema-reel-slide cinema-reel-1" />}
                            {reel[1] && <img src={reel[1]} alt="" aria-hidden="true" className="cinema-reel-slide cinema-reel-2" />}
                            {reel[2] && <img src={reel[2]} alt="" aria-hidden="true" className="cinema-reel-slide cinema-reel-3" />}
                        </>
                    )}
                    <div className="inv-cover-scrim absolute inset-0" />
                </div>
                <div className="safe-py-stage relative z-10 flex min-h-[100dvh] flex-1 flex-col justify-between px-6 text-white">
                    <div className="flex items-center justify-between">
                        <span className="text-lg font-bold tracking-tight text-[#e50914]">NIKAHFLIX</span>
                        <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-medium">HD</span>
                    </div>
                    <div className="space-y-3">
                        <div className="text-xs font-semibold text-[#46d369]">99% Cocok | {eventYear}</div>
                        <h1 className="text-4xl font-bold leading-tight tracking-tight">{coverHeading}</h1>
                        {coverSubheading && <p className="text-xs text-white/85">{coverSubheading}</p>}
                        {guestName && (
                            <div className="rounded-xl bg-black/55 px-4 py-3 text-xs">
                                <div className="text-white/75">Tamu Kehormatan</div>
                                <div className="mt-0.5 text-sm font-semibold">{guestName}</div>
                            </div>
                        )}
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn mt-2 w-full rounded-lg py-3 text-sm font-semibold">
                                Putar Cerita
                            </button>
                        ) : (
                            <div className="text-center text-xs text-white/75">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
            </>
        );
    }

    if (layoutStyle === 'spotify') {
        const tracks = [
            'Cerita Kita Mulai',
            'Janji Hari Ini',
            'Menuju Hari Bahagia',
        ];
        return (
            <div className="relative z-10 flex flex-1 flex-col justify-between overflow-hidden px-6 py-8">
                <div className="pointer-events-none absolute -right-16 -top-10 h-52 w-52 rounded-full bg-[#1db954]/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-[#1db954]/15 blur-3xl" />
                <div className="relative flex items-center justify-between text-[11px] font-medium text-white/70">
                    <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#1db954]" />
                        <span>Wedding Wrapped</span>
                    </span>
                    <span className="tabular-nums">{eventYear}</span>
                </div>

                <div className="relative my-auto py-5">
                    <div className="mx-auto aspect-square w-[78%] overflow-hidden rounded-[1.25rem] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.75)] ring-1 ring-white/10">
                        <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-full w-full object-cover" />
                    </div>
                    <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1db954]">Our Love Story</p>
                    <h1 className="mt-2 text-[2rem] font-bold leading-[1.05] tracking-tight text-white">{coverHeading}</h1>
                    {coverSubheading && <p className="mt-2 text-xs text-white/70">{coverSubheading}</p>}

                    <div className="mt-5 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                            <span>Top tracks</span>
                        </div>
                        <div className="mt-2 space-y-2">
                            {tracks.map((track, idx) => (
                                <div key={track} className={`flex items-center gap-3 rounded-xl px-2.5 py-2 ${idx === 0 ? 'bg-white/[0.08]' : ''}`}>
                                    <span className={`w-3 text-[10px] tabular-nums ${idx === 0 ? 'text-[#1db954]' : 'text-white/45'}`}>{idx + 1}</span>
                                    <div className="min-w-0 flex-1">
                                        <div className={`truncate text-xs font-medium ${idx === 0 ? 'text-white' : 'text-white/75'}`}>{track}</div>
                                        <div className="truncate text-[10px] text-white/45">{coverHeading}</div>
                                    </div>
                                    {idx === 0 ? (
                                        <div className="flex h-4 items-end gap-0.5">
                                            <span className="eq-bar h-2" />
                                            <span className="eq-bar h-4" />
                                            <span className="eq-bar h-3" />
                                        </div>
                                    ) : (
                                        <span className="text-[10px] text-white/35">3:0{idx + 2}</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {guestName && (
                        <div className="mt-4 flex items-center gap-3 rounded-xl px-1 text-xs">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1db954] text-[11px] font-bold text-[#08150c]">
                                {guestName.trim().charAt(0).toUpperCase() || 'T'}
                            </div>
                            <div className="min-w-0">
                                <div className="text-[10px] text-white/50">Untuk kamu</div>
                                <div className="truncate font-medium text-white/90">{guestName}</div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="relative">
                    {!opened ? (
                        <button type="button" onClick={onOpen} className="inv-accent-btn flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold">
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                            Putar Cerita Kami
                        </button>
                    ) : (
                        <div className="text-center text-xs text-white/60">Gulir ke bawah</div>
                    )}
                </div>
            </div>
        );
    }

    if (layoutStyle === 'retro') {
        return (
            <div className="relative z-10 flex flex-1 flex-col justify-center px-6 py-12">
                <div className="retro-cassette">
                    <div className="retro-stripes"><span /><span /><span /></div>
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span>{eventTypeName}</span>
                        <span className="tabular-nums">{eventYear}</span>
                    </div>
                    <div className="retro-window mt-3">
                        <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-52 w-full object-cover" />
                    </div>
                    <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight">{coverHeading}</h1>
                    {coverSubheading && <p className="inv-muted mt-1 text-xs font-medium">{coverSubheading}</p>}
                    <div className="mt-4 flex items-center justify-between">
                        <span className="retro-reel" />
                        <div className="mx-3 h-3 flex-1 rounded-full border-2 border-current opacity-70" />
                        <span className="retro-reel" />
                    </div>
                    {guestName && (
                        <div className="mt-4 rounded-lg border-2 border-dashed border-current px-3 py-2 text-xs">
                            <span className="inv-muted">Untuk </span>
                            <strong>{guestName}</strong>
                        </div>
                    )}
                </div>
                <div className="mt-7 text-center">
                    {!opened ? (
                        <button type="button" onClick={onOpen} className="ui-mech-btn">
                            <span className="ui-mech-top px-8 py-3 text-sm font-semibold">Putar Kaset</span>
                        </button>
                    ) : (
                        <div className="inv-muted text-xs">Kaset sedang diputar</div>
                    )}
                </div>
            </div>
        );
    }

    if (layoutStyle === 'mono') {
        return (
            <div className="relative z-10 flex flex-1 flex-col justify-between px-6 py-10">
                <div className="flex items-center justify-between text-xs font-medium">
                    <span>{eventTypeName}</span>
                    <span className="tabular-nums">{eventYear}</span>
                </div>
                <div>
                    <div className="mono-photo-frame mx-auto w-4/5 -rotate-2">
                        <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-72 w-full object-cover" />
                    </div>
                    <h1 className="mt-8 text-5xl font-semibold leading-[0.95] tracking-tighter">{coverHeading}</h1>
                    {coverSubheading && <p className="inv-muted mt-3 text-xs font-medium">{coverSubheading}</p>}
                </div>
                <div>
                    <div className="h-px w-full bg-current" />
                    <div className="mt-4 flex items-end justify-between gap-4">
                        <div className="min-w-0">
                            {guestName && (
                                <>
                                    <div className="inv-muted text-[11px]">Kepada Yth.</div>
                                    <div className="truncate text-sm font-semibold">{guestName}</div>
                                </>
                            )}
                        </div>
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn shrink-0 rounded-none px-6 py-3 text-sm font-medium">
                                Buka Undangan
                            </button>
                        ) : (
                            <div className="inv-muted text-xs">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    if (layoutStyle === 'red_black') {
        return (
            <div className="relative z-10 flex flex-1 flex-col">
                <div className="relative h-[58dvh] w-full">
                    <div className="rb-photo-cut absolute inset-0 overflow-hidden">
                        <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/30" />
                    </div>
                    <div className="rb-red-band" />
                    <div className="absolute top-6 left-6 text-xs font-semibold text-white">{eventTypeName}</div>
                </div>
                <div className="flex flex-1 flex-col justify-between px-6 pt-2 pb-9">
                    <div>
                        <h1 className="text-4xl font-semibold leading-tight tracking-tight">{coverHeading}</h1>
                        {coverSubheading && <p className="inv-accent-text mt-1.5 text-sm font-medium">{coverSubheading}</p>}
                        {guestName && (
                            <div className="mt-4 border-l-4 border-[#e11d2e] pl-3">
                                <div className="inv-muted text-[11px]">Kepada Yth.</div>
                                <div className="text-base font-semibold">{guestName}</div>
                            </div>
                        )}
                    </div>
                    <div className="pt-6">
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn w-full rounded-sm py-3.5 text-sm font-semibold">
                                Buka Undangan
                            </button>
                        ) : (
                            <div className="inv-muted text-center text-xs">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    if (layoutStyle === 'rose_garden') {
        return (
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
                <svg className="rose-sway h-16 w-56" viewBox="0 0 240 76" fill="none" aria-hidden="true">
                    <path d="M10 44C40 30 70 54 120 40C170 54 200 30 230 44" stroke="#3f8a52" strokeWidth="2.4" strokeLinecap="round" />
                    <circle cx="120" cy="34" r="22" className="ribbon-fill" />
                    <circle cx="62" cy="46" r="15" className="ribbon-fill" opacity="0.92" />
                    <circle cx="178" cy="46" r="15" className="ribbon-fill" opacity="0.92" />
                </svg>
                <div className="rose-sway relative mt-3">
                    <div className="rose-arch mx-auto h-72 w-56">
                        <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-full w-full object-cover" />
                    </div>
                </div>
                <div className="mt-6 space-y-1.5">
                    <div className="inv-accent-text text-xs font-semibold">{eventTypeName}</div>
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight">{coverHeading}</h1>
                    {coverSubheading && <p className="inv-muted text-xs font-medium">{coverSubheading}</p>}
                </div>
                {guestName && (
                    <div className="inv-surface mt-4 rounded-full px-5 py-2 text-xs shadow-md">
                        <span className="inv-muted">Untuk </span>
                        <strong>{guestName}</strong>
                    </div>
                )}
                <div className="mt-5">
                    {!opened ? (
                        <button type="button" onClick={onOpen} className="inv-accent-btn rounded-full px-8 py-3 text-sm font-medium shadow-xl">
                            Buka Undangan
                        </button>
                    ) : (
                        <div className="inv-muted text-xs">Gulir ke bawah</div>
                    )}
                </div>
            </div>
        );
    }

    if (layoutStyle === 'forest') {
        return (
            <>
                <div className={coverLayerClass}>
                    <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0f2a18]/75 via-[#0f2a18]/15 to-[#0f2a18]/80" />
                    <div className="forest-beam" />
                </div>
                <div className="safe-py-stage relative z-10 flex flex-1 flex-col items-center justify-center px-7 pb-32 text-center text-white">
                    <div className="rounded-full bg-black/45 px-4 py-1 text-xs font-medium">{eventTypeName}</div>
                    <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">{coverHeading}</h1>
                    {coverSubheading && <p className="mt-2 text-sm text-white/90">{coverSubheading}</p>}
                    {guestName && (
                        <div className="mt-5 rounded-2xl bg-black/50 px-5 py-3">
                            <div className="text-[11px] text-white/80">Kepada Yth.</div>
                            <div className="text-base font-semibold">{guestName}</div>
                        </div>
                    )}
                    <div className="mt-6">
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn rounded-full px-8 py-3 text-sm font-medium shadow-xl">
                                Buka Undangan
                            </button>
                        ) : (
                            <div className="text-xs text-white/85">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
                <svg className="absolute inset-x-0 bottom-0 z-[5] h-32 w-full" viewBox="0 0 440 120" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 70Q110 20 220 60T440 50V120H0Z" fill="#3f8a52" />
                    <path d="M0 90Q130 40 250 85T440 75V120H0Z" fill="#2f6b3f" />
                    <path d="M0 105Q120 70 240 100T440 95V120H0Z" fill="#1f4d2c" />
                </svg>
            </>
        );
    }

    if (layoutStyle === 'ocean') {
        return (
            <>
                <div className={coverLayerClass}>
                    <div className="absolute inset-0 bg-gradient-to-b from-[#d8f0fa] via-[#9fd5ea] to-[#0a7ea4]" />
                    <span className="ocean-bubble" />
                    <span className="ocean-bubble" />
                    <span className="ocean-bubble" />
                </div>
                <div className="relative z-10 flex flex-1 flex-col items-center px-6 pt-14 pb-28 text-center">
                    <div className="h-56 w-56 overflow-hidden rounded-full shadow-2xl ring-8 ring-white">
                        <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="mt-7 space-y-1.5">
                        <div className="text-xs font-semibold text-[#075a77]">{eventTypeName}</div>
                        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-[#0c2a3d]">{coverHeading}</h1>
                        {coverSubheading && <p className="text-xs font-medium text-[#0c2a3d]/80">{coverSubheading}</p>}
                    </div>
                    {guestName && (
                        <div className="mt-4 rounded-2xl bg-white/85 px-5 py-2.5 text-[#0c2a3d] shadow-md">
                            <div className="text-[11px] text-[#4a6b80]">Kepada Yth.</div>
                            <div className="text-sm font-semibold">{guestName}</div>
                        </div>
                    )}
                    <div className="mt-5">
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn rounded-full px-8 py-3 text-sm font-medium shadow-xl">
                                Buka Undangan
                            </button>
                        ) : (
                            <div className="text-xs font-medium text-white">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
                <svg className="ocean-wave ocean-wave-cover ocean-wave-back" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 60C150 20 450 100 600 60C750 20 1050 100 1200 60L1200 120L0 120Z" fill="#0e6e94" fillOpacity="0.35" />
                </svg>
                <svg className="ocean-wave ocean-wave-cover" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 70C150 30 450 110 600 70C750 30 1050 110 1200 70L1200 120L0 120Z" fill="#0a4f6e" fillOpacity="0.45" />
                </svg>
            </>
        );
    }

    const isVelvetEnvelope =
        !coverVideoUrl &&
        (openingVariant === 'velvet_envelope' ||
            (openingVariant === 'envelope' &&
                (data.theme.styleToken === 'theme-crimson-ribbon' ||
                    data.theme.styleToken === 'theme-ivory-silk' ||
                    data.theme.styleToken === 'theme-editorial-ivory')));

    if (isVelvetEnvelope) {
        const initials = coverHeading
            .split(/\s*(?:&|dan)\s*/i)
            .map((part) => part.trim().charAt(0).toUpperCase())
            .filter(Boolean)
            .slice(0, 2)
            .join('') || 'CH';

        return (
            <div className="velvet-env-backdrop relative flex flex-1 flex-col items-center justify-between overflow-hidden px-5 py-12 text-center text-[#f7efe6]">
                <img
                    src="/images/overlays/bg-velvet-burgundy.webp"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-95"
                />
                <div className="velvet-env-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

                <div className="relative z-10 flex flex-col items-center gap-3 pt-2">
                    <div className="velvet-monogram-ring flex h-14 w-11 items-center justify-center rounded-full border border-[#e7d4ba]/65 text-lg tracking-wide text-[#f4e7d4]">
                        <span className="inv-display-font">{initials}</span>
                    </div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#e7d4ba]/90">
                        {eventTypeName}
                    </div>
                    <h1 className="inv-display-font px-2 text-4xl leading-none text-[#fbf5ec] sm:text-5xl">
                        {coverHeading}
                    </h1>
                </div>

                <div className="relative z-10 my-6 w-full max-w-[308px]">
                    <div
                        role="button"
                        tabIndex={0}
                        onClick={onOpen}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onOpen();
                            }
                        }}
                        aria-label="Buka amplop undangan"
                        className="velvet-env-stage cursor-pointer focus:outline-none"
                    >
                        <div className="velvet-env-shell">
                            <div className={`velvet-env-letter ${envStage >= 2 ? 'velvet-env-letter-out' : ''}`}>
                                <div className="text-[8.5px] font-medium uppercase tracking-[0.24em] text-[#851b2b]/80">
                                    {eventTypeName}
                                </div>
                                <div className="inv-display-font mt-1 text-2xl leading-tight text-[#2b1016]">
                                    {coverHeading}
                                </div>
                                {coverSubheading && (
                                    <div className="mt-1 text-[10px] tracking-wide text-[#5a3b42]">
                                        {coverSubheading}
                                    </div>
                                )}
                                {guestName && (
                                    <div className="mt-2 border-t border-[#851b2b]/15 pt-1.5 text-[9.5px] text-[#3a1f25]">
                                        <span className="opacity-70">Kepada Yth. </span>
                                        <strong className="font-semibold">{guestName}</strong>
                                    </div>
                                )}
                            </div>

                            <div className="velvet-env-pocket" aria-hidden="true">
                                <svg viewBox="0 0 320 198" className="h-full w-full" preserveAspectRatio="none">
                                    <polygon points="0,0 160,108 0,198" fill="#efe6d7" />
                                    <polygon points="320,0 160,108 320,198" fill="#e9decb" />
                                    <polygon points="0,198 160,94 320,198" fill="#f7f1e6" />
                                    <path d="M0,198 L160,94 L320,198" fill="none" stroke="#d9c8ae" strokeWidth="1" />
                                    <path d="M10,12 Q42,46 82,22 T160,44 T238,22 T310,12" fill="none" stroke="#dfd2bc" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.65" />
                                </svg>
                            </div>

                            <div className={`velvet-env-flap ${envStage >= 1 ? 'velvet-env-flap-open' : ''}`} aria-hidden="true">
                                <svg viewBox="0 0 320 124" className="h-full w-full drop-shadow-md" preserveAspectRatio="none">
                                    <defs>
                                        <pattern id="laceDots" width="12" height="12" patternUnits="userSpaceOnUse">
                                            <circle cx="6" cy="6" r="1.4" fill="#d8c8ad" opacity="0.55" />
                                            <circle cx="0" cy="0" r="0.8" fill="#e8dcc8" opacity="0.6" />
                                        </pattern>
                                    </defs>
                                    <path d="M0,0 L320,0 L320,16 Q296,54 252,72 Q204,96 160,120 Q116,96 68,72 Q24,54 0,16 Z" fill="#fbf7f0" />
                                    <path d="M0,0 L320,0 L320,16 Q296,54 252,72 Q204,96 160,120 Q116,96 68,72 Q24,54 0,16 Z" fill="url(#laceDots)" />
                                    <path d="M0,16 Q24,54 68,72 Q116,96 160,120 Q204,96 252,72 Q296,54 320,16" fill="none" stroke="#d5c2a4" strokeWidth="1.5" strokeDasharray="4 3" />
                                    <path d="M10,12 Q42,48 80,66 Q120,86 160,108 Q200,86 240,66 Q278,48 310,12" fill="none" stroke="#e4d6bf" strokeWidth="0.9" />
                                </svg>
                            </div>

                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onOpen();
                                }}
                                aria-label="Segel lilin buka undangan"
                                className={`velvet-wax-seal ${envStage >= 1 ? 'velvet-wax-seal-open' : ''}`}
                            >
                                <span className="inv-display-font text-base tracking-normal text-[#f2ded0]">{initials}</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 pb-2">
                    {!opened ? (
                        <button
                            type="button"
                            onClick={onOpen}
                            className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#f2e4d3]/90 transition hover:text-white"
                        >
                            Ketuk Amplop untuk Membuka
                        </button>
                    ) : (
                        <div className="text-[10px] uppercase tracking-[0.22em] text-[#f2e4d3]/70">
                            Gulir ke bawah
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (openingVariant === 'envelope' && !coverVideoUrl) {
        return (
            <>
                {coverUrl && (
                    <div className={coverLayerClass} aria-hidden="true">
                        <img src={coverUrl} alt="" className="inv-slide-photo-bg" />
                        <div className="inv-slide-photo-scrim-light" />
                    </div>
                )}
                <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
                    <Ribbon variant={ribbonVariant} className="mb-3" />
                    <div className="env-stage w-full max-w-[340px]">
                        <div className="env-body">
                            <div className={`env-flap ${envStage >= 1 ? 'env-flap-open' : ''}`} />
                            <div className={`env-card ${envStage >= 2 ? 'env-card-out' : ''}`}>
                                {coverUrl && (
                                    <div className="mx-auto mb-3 h-28 w-24 overflow-hidden rounded-t-full shadow-md">
                                        <img src={coverUrl} alt={data.title} className="h-full w-full object-cover" />
                                    </div>
                                )}
                                <div className="inv-accent-text text-[11px] font-semibold">{eventTypeName}</div>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight">{coverHeading}</h1>
                                {coverSubheading && <p className="inv-muted mt-1 text-[11px]">{coverSubheading}</p>}
                                {guestName && (
                                    <div className="inv-tint mt-3 rounded-xl px-3 py-2 text-xs">
                                        <div className="inv-muted text-[10px]">Kepada Yth.</div>
                                        <div className="font-semibold">{guestName}</div>
                                    </div>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={onOpen}
                                aria-label="Buka amplop undangan"
                                className={`env-seal ${envStage >= 1 ? 'env-seal-fade' : ''}`}
                            >
                                CH
                            </button>
                        </div>
                    </div>
                    <div className="mt-8">
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn rounded-full px-7 py-3 text-sm font-medium shadow-xl">
                                Buka Undangan
                            </button>
                        ) : (
                            <div className="inv-muted text-xs">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
            </>
        );
    }

    if (openingVariant === 'petal_veil' && !coverVideoUrl) {
        return (
            <>
                <div className={coverLayerClass}>
                    <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="anim-cover-zoom absolute inset-0 h-full w-full object-cover" />
                    <div className="inv-cover-scrim absolute inset-0" />
                </div>
                <div className={`veil-curtain ${opened ? 'veil-curtain-open' : ''}`} aria-hidden="true">
                    <div className="veil-sheen" />
                </div>
                <div className="safe-py-stage relative z-10 flex flex-1 flex-col justify-between px-8 text-center text-white">
                    <div className="flex flex-col items-center gap-3">
                        <span className="rounded-full border border-white/30 bg-black/25 px-4 py-1 text-[11px] font-medium tracking-[0.16em] uppercase backdrop-blur-sm">{eventTypeName}</span>
                        <Ribbon variant={ribbonVariant} className="opacity-95" />
                    </div>
                    <div className="space-y-4">
                        <p className="text-[11px] font-medium tracking-[0.28em] uppercase text-white/80">The Wedding Of</p>
                        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{coverHeading}</h1>
                        {coverSubheading && <p className="text-sm tracking-wide text-white/90">{coverSubheading}</p>}
                        <div className="mx-auto flex items-center justify-center gap-3 text-white/70">
                            <span className="h-px w-10 bg-white/45" />
                            <span className="text-[10px] tracking-[0.3em] uppercase">{eventYear}</span>
                            <span className="h-px w-10 bg-white/45" />
                        </div>
                        {guestName && (
                            <div className="mx-auto mt-2 max-w-xs rounded-2xl border border-white/20 bg-white/12 px-5 py-4 backdrop-blur-md">
                                <div className="text-[10px] tracking-[0.18em] uppercase text-white/75">Kepada Yth.</div>
                                <div className="mt-1 text-base font-semibold">{guestName}</div>
                            </div>
                        )}
                        {coverBody && <p className="mx-auto max-w-xs text-xs leading-relaxed text-white/85">{coverBody}</p>}
                        <div className="pt-2">
                            {!opened ? (
                                <button type="button" onClick={onOpen} className="inv-accent-btn inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-medium shadow-xl">
                                    Buka Undangan
                                </button>
                            ) : (
                                <div className="text-xs text-white/85">Gulir ke bawah</div>
                            )}
                        </div>
                    </div>
                    <div className="text-[10px] tracking-[0.24em] uppercase text-white/60">Cerita Hari Ini</div>
                </div>
            </>
        );
    }

    const isArch = coverLayout === 'arch_frame' && coverUrl && !coverVideoUrl;

    return (
        <>
            <div className={coverLayerClass}>
                <CoverMedia url={coverUrl} video={coverVideoUrl} alt={data.title} className="anim-cover-zoom absolute inset-0 h-full w-full object-cover" />
                <div className="inv-cover-scrim absolute inset-0" />
            </div>
            <div className="safe-py-stage relative z-10 flex flex-1 flex-col justify-between px-8 text-center text-white">
                <div className="flex justify-center">
                    <span className="rounded-full border border-white/25 bg-black/35 px-4 py-1 text-[11px] font-medium tracking-wide backdrop-blur-sm">{eventTypeName}</span>
                </div>
                <div className="space-y-4">
                    {isArch ? (
                        <div className="mx-auto mb-1 w-44 overflow-hidden rounded-t-[999px] border border-white/45 shadow-2xl sm:w-52">
                            <img src={coverUrl} alt={data.title} className="aspect-[3/4] w-full object-cover" />
                        </div>
                    ) : null}
                    <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/75">The Wedding Of</p>
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{coverHeading}</h1>
                    {coverSubheading && <p className="text-sm tracking-wide text-white/90">{coverSubheading}</p>}
                    <div className="mx-auto flex items-center justify-center gap-3 text-white/65">
                        <span className="h-px w-10 bg-white/40" />
                        <span className="text-[10px] tracking-[0.3em] uppercase">{eventYear}</span>
                        <span className="h-px w-10 bg-white/40" />
                    </div>
                    {guestName && (
                        <div className="mx-auto mt-2 max-w-xs rounded-2xl border border-white/20 bg-white/12 px-5 py-4 text-white backdrop-blur-md">
                            <div className="text-[10px] tracking-[0.18em] uppercase text-white/75">Kepada Yth.</div>
                            <div className="mt-1 text-base font-semibold">{guestName}</div>
                        </div>
                    )}
                    {coverBody && <p className="mx-auto max-w-xs text-xs leading-relaxed text-white/85">{coverBody}</p>}
                    <div className="pt-2">
                        {!opened ? (
                            <button type="button" onClick={onOpen} className="inv-accent-btn inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-medium shadow-xl">
                                Buka Undangan
                            </button>
                        ) : (
                            <div className="text-xs text-white/85">Gulir ke bawah</div>
                        )}
                    </div>
                </div>
                <div className="text-[10px] tracking-[0.24em] uppercase text-white/55">Cerita Hari Ini</div>
            </div>
        </>
    );
}
