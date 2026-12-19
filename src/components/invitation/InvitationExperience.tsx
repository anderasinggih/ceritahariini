'use client';

import Link from 'next/link';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import type { InvitationWishView, PublicInvitationViewModel } from '@/lib/demo-content';
import { buildGoogleCalendarUrl } from '@/lib/calendar';
import { formatDateId } from '@/lib/format';
import { playPageFlipSound, unlockPageFlipSound } from '@/lib/page-flip-sound';
import {
    ALLOWED_EMOJIS,
    FRESH_LAYOUTS,
    SPECIAL_COVER_LAYOUTS,
    THEME_FONT_TOKENS,
    elevationClass,
    isDarkStyle,
    mapToneClass,
} from '@/lib/themes';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { GuestQrCard } from '@/components/ui/GuestQrCard';
import { ThemeMap } from '@/components/ui/ThemeMap';
import { BookFlipStage } from './BookFlipStage';
import { CoverStage } from './CoverStage';
import { EventDateCalendar } from './EventDateCalendar';
import { GuestStoryCard } from './GuestStoryCard';
import { GallerySlideshow, SlidePhotoBackdrop, type SlideTransitionMode } from './SlidePhotoBackdrop';
import { ThemeDecor } from './ThemeDecor';

interface InvitationExperienceProps {
    data: PublicInvitationViewModel;
    initialOpened?: boolean;
}

export function InvitationExperience({ data, initialOpened = false }: InvitationExperienceProps) {
    const [opened, setOpened] = useState(initialOpened);
    const [envStage, setEnvStage] = useState(initialOpened ? 2 : 0);
    const [playing, setPlaying] = useState(false);
    const [lightboxUrl, setLightboxUrl] = useState('');
    const [copiedKey, setCopiedKey] = useState('');
    const [burstKey, setBurstKey] = useState('');
    const [pbMonoStrip, setPbMonoStrip] = useState(false);
    const [deckIdx, setDeckIdx] = useState(0);
    const [bookSoundEnabled, setBookSoundEnabled] = useState(true);
    const [showAllWishes, setShowAllWishes] = useState(false);

    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpName, setRsvpName] = useState(data.guestName || '');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpSession, setRsvpSession] = useState('');
    const [rsvpNote, setRsvpNote] = useState('');
    const [rsvpFeedback, setRsvpFeedback] = useState('');
    const [rsvpToken, setRsvpToken] = useState(data.guest?.checkinToken || (data.isDemo ? 'DEMO0TIKET01' : ''));
    const [storyGuestToken, setStoryGuestToken] = useState<string | null>(data.guest?.slugToken ?? null);
    const [rsvpConfirmedStatus, setRsvpConfirmedStatus] = useState<string | null>(null);

    const [wishName, setWishName] = useState(data.guestName || '');
    const [wishMessage, setWishMessage] = useState('');
    const [wishFeedback, setWishFeedback] = useState('');
    const [wishes, setWishes] = useState<InvitationWishView[]>(data.wishes);
    const [hasWished, setHasWished] = useState(data.hasWished);

    const [countdown, setCountdown] = useState({ d: '00', h: '00', m: '00', s: '00' });

    const contentRootRef = useRef<HTMLDivElement | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const busyRef = useRef(false);
    const armedRef = useRef(false);
    const touchStartYRef = useRef(0);
    const userPausedRef = useRef(false);

    const isDark = isDarkStyle(data.theme.styleToken);
    const elevClass = elevationClass(data.theme.cardElevation);
    const mapTone = mapToneClass(data.theme.mapStyleVariant);
    const layoutStyle = data.theme.layoutStyle;
    const isFresh = (FRESH_LAYOUTS as readonly string[]).includes(layoutStyle);
    const isNewspaper = layoutStyle === 'newspaper';
    const isPhotobooth = layoutStyle === 'photobooth';
    const isStage3d = layoutStyle === 'stage_3d';
    const isVelocity3d = layoutStyle === 'velocity_3d';
    const is3dWorld = isStage3d || isVelocity3d;
    const isSpecialCover = (SPECIAL_COVER_LAYOUTS as readonly string[]).includes(layoutStyle);
    const isSwipeOnly = layoutStyle === 'boarding_pass';
    const isBookMode = data.theme.navigationMode === 'book';
    const hasAudio = Boolean(data.audioUrl || data.youtubeVideoId);

    const coverSection = data.sections.find((s) => s.sectionKey === 'cover');
    const coverHeading = coverSection?.contentJson?.heading || data.title;
    const coverSubheading = coverSection?.contentJson?.subheading || formatDateId(data.eventDate);
    const coverBody = coverSection?.contentJson?.body || '';
    const eventYear = data.eventDate ? data.eventDate.slice(0, 4) : String(new Date().getFullYear());

    useEffect(() => {
        const root = document.documentElement;
        root.classList.add('inv-theme-root', data.theme.styleToken);
        return () => {
            root.classList.remove('inv-theme-root', 'inv-theme-opened', data.theme.styleToken);
        };
    }, [data.theme.styleToken]);

    useEffect(() => {
        document.documentElement.classList.toggle('inv-theme-opened', opened);
    }, [opened]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            armedRef.current = true;
        }, 520);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!initialOpened) {
            return;
        }
        const id = window.requestAnimationFrame(() => {
            const target = contentRootRef.current?.querySelector<HTMLElement>('[data-content-start]');
            if (target) {
                window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'auto' });
            }
        });
        return () => window.cancelAnimationFrame(id);
    }, [initialOpened]);

    useEffect(() => {
        const root = contentRootRef.current;
        if (!opened || !root) {
            return;
        }
        const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (items.length === 0) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('inv-reveal-in');
                        observer.unobserve(entry.target);
                    }
                }
            },
            { threshold: 0.14 },
        );
        const rafId = window.requestAnimationFrame(() => {
            items.forEach((el) => observer.observe(el));
        });
        return () => {
            window.cancelAnimationFrame(rafId);
            observer.disconnect();
        };
    }, [opened]);

    useEffect(() => {
        if (!data.eventDate) {
            return;
        }
        const target = new Date(`${data.eventDate}T09:00:00`).getTime();
        const tick = () => {
            const diff = target - Date.now();
            if (Number.isNaN(target) || diff <= 0) {
                setCountdown({ d: '00', h: '00', m: '00', s: '00' });
                return;
            }
            const total = Math.floor(diff / 1000);
            setCountdown({
                d: String(Math.floor(total / 86400)).padStart(2, '0'),
                h: String(Math.floor((total % 86400) / 3600)).padStart(2, '0'),
                m: String(Math.floor((total % 3600) / 60)).padStart(2, '0'),
                s: String(total % 60).padStart(2, '0'),
            });
        };
        tick();
        const id = window.setInterval(tick, 1000);
        return () => window.clearInterval(id);
    }, [data.eventDate]);

    const openInvitation = useCallback(() => {
        if (opened || busyRef.current) {
            return;
        }
        busyRef.current = true;
        userPausedRef.current = false;
        if (isBookMode) {
            unlockPageFlipSound();
            if (bookSoundEnabled) {
                playPageFlipSound('next');
            }
        }
        if (data.audioUrl && audioRef.current) {
            audioRef.current.play().then(() => setPlaying(true)).catch(() => {
                setPlaying(false);
            });
        } else if (data.youtubeVideoId) {
            setPlaying(true);
        }
        setEnvStage(1);
        window.setTimeout(() => setEnvStage(2), 300);
        window.setTimeout(() => {
            setOpened(true);
            busyRef.current = false;
        }, isSpecialCover ? 620 : 980);
    }, [bookSoundEnabled, data.audioUrl, data.youtubeVideoId, isBookMode, isSpecialCover, opened]);

    useEffect(() => {
        if (!opened || !data.audioUrl || data.youtubeVideoId || playing || userPausedRef.current) {
            return;
        }
        const unlock = () => {
            const el = audioRef.current;
            if (!el || userPausedRef.current) {
                return;
            }
            el.play()
                .then(() => setPlaying(true))
                .catch(() => {});
        };
        window.addEventListener('touchend', unlock, { once: true, passive: true });
        window.addEventListener('click', unlock, { once: true });
        return () => {
            window.removeEventListener('touchend', unlock);
            window.removeEventListener('click', unlock);
        };
    }, [opened, data.audioUrl, data.youtubeVideoId, playing]);

    const toggleAudio = () => {
        if (data.youtubeVideoId) {
            setPlaying((p) => {
                userPausedRef.current = p;
                return !p;
            });
            return;
        }
        const el = audioRef.current;
        if (!el) return;
        if (playing) {
            userPausedRef.current = true;
            el.pause();
            setPlaying(false);
        } else {
            userPausedRef.current = false;
            el.play().then(() => setPlaying(true)).catch(() => {});
        }
    };

    const copyText = async (text: string, key: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            setBurstKey(key);
            window.setTimeout(() => setBurstKey((b) => (b === key ? '' : b)), 650);
            window.setTimeout(() => setCopiedKey((c) => (c === key ? '' : c)), 2000);
        } catch {
            return;
        }
    };

    const submitRsvp = async (e: React.FormEvent) => {
        e.preventDefault();
        setRsvpFeedback('');
        const res = await fetch(`/api/public/${data.slug}/rsvp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                guestToken: data.guest?.slugToken ?? null,
                name: rsvpName,
                rsvpStatus,
                attendingCount: rsvpCount,
                rsvpSession: rsvpSession || null,
                rsvpNote: rsvpNote || null,
            }),
        });
        const json = await res.json();
        if (!res.ok) {
            setRsvpFeedback(json.error || 'Gagal menyimpan konfirmasi.');
            return;
        }
        setRsvpFeedback(json.message);
        setRsvpConfirmedStatus(rsvpStatus);
        if (json.checkinToken) {
            setRsvpToken(json.checkinToken);
        }
        if (json.guestToken) {
            setStoryGuestToken(json.guestToken);
        }
    };

    const submitWish = async (e: React.FormEvent) => {
        e.preventDefault();
        if (hasWished) {
            return;
        }
        setWishFeedback('');
        const res = await fetch(`/api/public/${data.slug}/wishes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                guestToken: data.guest?.slugToken ?? null,
                senderName: wishName,
                message: wishMessage,
            }),
        });
        const json = await res.json();
        if (!res.ok) {
            setWishFeedback(json.error || 'Gagal mengirim ucapan.');
            if (res.status === 409) {
                setHasWished(true);
            }
            return;
        }
        setWishFeedback(json.message);
        setWishMessage('');
        setHasWished(true);
        if (json.wish) {
            setWishes((prev) => [json.wish, ...prev]);
        }
    };

    const toggleReaction = async (wishId: number, emoji: string) => {
        const bKey = `react-${wishId}-${emoji}`;
        setBurstKey(bKey);
        window.setTimeout(() => setBurstKey((b) => (b === bKey ? '' : b)), 650);
        if (data.isPreview) {
            setWishes((prev) =>
                prev.map((w) => {
                    if (w.id !== wishId) return w;
                    const active = w.activeEmojis.includes(emoji)
                        ? w.activeEmojis.filter((k) => k !== emoji)
                        : [...w.activeEmojis, emoji];
                    const delta = w.activeEmojis.includes(emoji) ? -1 : 1;
                    return {
                        ...w,
                        activeEmojis: active,
                        reactionCounts: { ...w.reactionCounts, [emoji]: Math.max(0, (w.reactionCounts[emoji] || 0) + delta) },
                    };
                }),
            );
            return;
        }

        const res = await fetch(`/api/public/${data.slug}/wishes/${wishId}/react`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ emoji }),
        });
        if (!res.ok) return;
        const json = await res.json();
        setWishes((prev) =>
            prev.map((w) => (w.id === wishId ? { ...w, reactionCounts: json.counts, activeEmojis: json.active } : w)),
        );
    };

    const resolveSlideMedia = (
        content: Record<string, string>,
        idx: number,
    ): { photos: string[]; transition: SlideTransitionMode } => {
        const mode = content.bg_mode || 'auto';
        const transitions: SlideTransitionMode[] = ['zoom', 'pan_left', 'fade', 'pan_right'];
        const chosenTransition = content.bg_transition;
        const transition: SlideTransitionMode =
            chosenTransition === 'fade' ||
            chosenTransition === 'zoom' ||
            chosenTransition === 'pan_left' ||
            chosenTransition === 'pan_right'
                ? chosenTransition
                : transitions[idx % transitions.length];

        if (mode === 'none') {
            return { photos: [], transition };
        }

        if (mode === 'custom' && content.bg_photos) {
            const custom = content.bg_photos
                .split(',')
                .map((u) => u.trim())
                .filter(Boolean);
            if (custom.length > 0) {
                return { photos: custom, transition };
            }
        }

        const pool = data.slidePhotoPool;
        if (pool.length === 0 || data.theme.slideBgMode === 'editorial_clean') {
            return { photos: [], transition };
        }

        const basePool = pool.length > 2 ? pool.slice(1) : pool;
        const startOffset = idx % basePool.length;
        const ordered: string[] = [];
        for (let i = 0; i < Math.min(4, basePool.length); i++) {
            ordered.push(basePool[(startOffset + i) % basePool.length]);
        }
        if (ordered.length === 1 && pool.length > 1) {
            const alt = pool.find((u) => u !== ordered[0]);
            if (alt) {
                ordered.push(alt);
            }
        }
        return { photos: ordered, transition };
    };

    const contentSections = data.sections.filter((s) => s.sectionKey !== 'cover');

    const fontClass = THEME_FONT_TOKENS[data.theme.styleToken] ?? '';

    return (
        <div className={`${data.theme.styleToken} inv-lay-${layoutStyle} inv-stage ${fontClass} font-sans antialiased`}>
            <div className="inv-bg-fill" aria-hidden="true" />
            {data.isPreview && (
                <div className="safe-top-pill fixed left-1/2 z-50 w-[min(calc(100%-1.5rem),416px)] -translate-x-1/2 rounded-full bg-cocoa-950/80 px-4 py-2 text-[11px] text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                        {data.isDemo ? (
                            <>
                                <span className="truncate">
                                    Demo Tema <strong>{data.theme.name}</strong>
                                </span>
                                <div className="flex shrink-0 items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (opened) {
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            } else {
                                                openInvitation();
                                            }
                                        }}
                                        className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium text-white"
                                    >
                                        {opened ? 'Sampul' : 'Buka'}
                                    </button>
                                    <Link
                                        href={`/register?next=${encodeURIComponent(`/invitations/create?theme=${data.theme.slug}`)}`}
                                        className="rounded-full bg-crimson-700 px-2.5 py-0.5 font-medium text-white"
                                    >
                                        Pakai
                                    </Link>
                                    <Link href="/" className="underline">
                                        Tutup
                                    </Link>
                                </div>
                            </>
                        ) : (
                            <>
                                <span className="truncate">
                                    Mode Pratinjau | <strong>{data.status}</strong>
                                </span>
                                <Link href={`/invitations/${data.id}/edit`} className="shrink-0 underline">
                                    Editor
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}

            <div
                onWheel={(e) => {
                    if (!isSwipeOnly && armedRef.current && !opened && e.deltaY > 24) {
                        openInvitation();
                    }
                }}
                onTouchStart={(e) => {
                    touchStartYRef.current = e.touches[0]?.clientY || 0;
                }}
                onTouchMove={(e) => {
                    const y = e.touches[0]?.clientY || 0;
                    if (!isSwipeOnly && armedRef.current && !opened && touchStartYRef.current - y > 36) {
                        openInvitation();
                    }
                }}
                className="inv-sheet relative mx-auto max-w-[440px]"
            >
                <ThemeDecor
                    layoutStyle={layoutStyle}
                    overlayVariant={data.theme.overlayVariant}
                    openingVariant={data.theme.openingVariant}
                    styleToken={data.theme.styleToken}
                    opened={opened}
                    envStage={envStage}
                    isSpecialCover={isSpecialCover}
                />

                {data.youtubeVideoId && playing && (
                    <div className="sr-only-player" aria-hidden="true">
                        <iframe
                            src={`https://www.youtube.com/embed/${data.youtubeVideoId}?autoplay=1&loop=1&playlist=${data.youtubeVideoId}&start=${data.youtubeStartSeconds}&playsinline=1&controls=0&rel=0&modestbranding=1`}
                            title="Musik undangan"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            referrerPolicy="strict-origin-when-cross-origin"
                        />
                    </div>
                )}

                {data.audioUrl && !data.youtubeVideoId && (
                    <audio
                        ref={audioRef}
                        loop
                        preload="auto"
                        playsInline
                        onPlay={() => setPlaying(true)}
                        onPause={() => setPlaying(false)}
                    >
                        <source src={data.audioUrl} />
                    </audio>
                )}

                {opened && hasAudio && (
                    <div className="safe-bottom-fab fixed right-4 z-40 flex flex-col gap-2">
                        <button
                            type="button"
                            onClick={toggleAudio}
                            aria-label="Putar atau jeda musik"
                            className="inv-accent-btn inline-flex h-10 w-10 items-center justify-center rounded-full shadow-lg"
                        >
                            {playing ? (
                                <svg className="anim-vinyl-spin h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="9" />
                                    <circle cx="12" cy="12" r="2.5" />
                                </svg>
                            ) : (
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                            )}
                        </button>
                    </div>
                )}


                <div
                    ref={contentRootRef}
                    className={opened ? (isBookMode ? 'h-[100dvh] overflow-hidden' : 'inv-content-root') : 'inv-full-h'}
                >
                    {(!opened || !isBookMode) && (
                        <section className="inv-slide relative flex min-h-[100svh] min-h-[100dvh] flex-col justify-between overflow-hidden">
                            <CoverStage
                                data={data}
                                coverHeading={coverHeading}
                                coverSubheading={coverSubheading}
                                coverBody={coverBody}
                                eventYear={eventYear}
                                opened={opened}
                                envStage={envStage}
                                onOpen={openInvitation}
                            />
                        </section>
                    )}

                    {opened && (() => {
                        const rawEntries: Array<{ label: string; node: ReactNode }> = contentSections.map((section, idx) => ({
                            label: isNewspaper && section.sectionKey === 'quote' ? 'Tajuk Rencana' : section.title,
                            node: (() => {
                                const c = section.contentJson || {};
                                const slideMedia = resolveSlideMedia(c, idx);
                                const scrimClass = isDark ? 'inv-slide-photo-scrim-dark' : 'inv-slide-photo-scrim-light';
                                const depthClass = is3dWorld ? 'vel3d-depth-bg' : '';

                                if (section.sectionKey === 'quote') {
                                    if (isNewspaper) {
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-5 py-10">
                                                <div className="relative z-10 space-y-5">
                                                    <div className="flex items-center justify-between border-y border-black py-1 text-[10px] font-semibold uppercase tracking-wide">
                                                        <span>Koran Cerita Hari Ini</span>
                                                        <span className="tabular-nums">Hal. 02 • Tajuk Rencana</span>
                                                    </div>
                                                    <article className="border border-black bg-white p-5">
                                                        <div className="inline-block bg-black px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                                                            Tajuk Rencana
                                                        </div>
                                                        <h2 className="mt-2 text-2xl font-bold leading-tight tracking-tight uppercase">
                                                            {c.heading || 'Menyambut Babak Baru Bersama Keluarga'}
                                                        </h2>
                                                        <div className="inv-muted mt-1 border-b border-black pb-2 text-[10px] font-medium">
                                                            Oleh: Redaksi Cerita Hari Ini {c.subheading ? `• ${c.subheading}` : ''}
                                                        </div>
                                                        {c.body && (
                                                            <div className="news-columns-2 mt-3 text-xs leading-relaxed">
                                                                <p className="news-dropcap whitespace-pre-line">{c.body}</p>
                                                            </div>
                                                        )}
                                                    </article>
                                                    {data.eventDate && (
                                                        <div className="border-2 border-black bg-white p-4 text-center">
                                                            <div className="border-b border-black pb-1.5 text-[10px] font-bold uppercase tracking-wider">
                                                                Hitung Mundur Menuju Hari Acara
                                                            </div>
                                                            <div className="mt-3 grid grid-cols-4 divide-x divide-black border border-black tabular-nums">
                                                                {[
                                                                    { v: countdown.d, l: 'Hari' },
                                                                    { v: countdown.h, l: 'Jam' },
                                                                    { v: countdown.m, l: 'Menit' },
                                                                    { v: countdown.s, l: 'Detik' },
                                                                ].map((item) => (
                                                                    <div key={item.l} className="py-2.5">
                                                                        <div className="text-xl font-bold">{item.v}</div>
                                                                        <div className="inv-muted text-[9px] uppercase">{item.l}</div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </section>
                                        );
                                    }
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div data-cam={idx} className={`relative z-10 space-y-6 ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                {(c.body || c.heading) && (
                                                    <div data-reveal="1" className={`${elevClass} inv-surface inv-reveal rounded-2xl px-6 py-7 text-center`}>
                                                        <div className="inv-accent-text text-xs font-semibold">
                                                            {layoutStyle === 'netflix' ? 'Sinopsis Cerita' : layoutStyle === 'spotify' ? 'Lirik Pembuka' : section.title}
                                                        </div>
                                                        {c.heading && <h2 className="mt-2 text-xl font-semibold tracking-tight">{c.heading}</h2>}
                                                        {c.body && <p className={`inv-muted mt-3 whitespace-pre-line text-sm leading-relaxed ${layoutStyle === 'newspaper' ? 'news-dropcap text-left' : ''}`}>{c.body}</p>}
                                                        {c.subheading && <p className="inv-accent-text mt-3 text-xs font-semibold">{c.subheading}</p>}
                                                    </div>
                                                )}
                                                {data.eventDate && (
                                                    <div data-reveal="1" className={`${elevClass} inv-surface inv-reveal inv-reveal-d1 rounded-2xl p-6 text-center`}>
                                                        <div className="inv-muted text-xs font-medium">Menuju Hari Acara</div>
                                                        <div className="mt-4 grid grid-cols-4 gap-2 tabular-nums">
                                                            {[
                                                                { v: countdown.d, l: 'Hari' },
                                                                { v: countdown.h, l: 'Jam' },
                                                                { v: countdown.m, l: 'Menit' },
                                                                { v: countdown.s, l: 'Detik' },
                                                            ].map((item) => (
                                                                <div key={item.l} className="inv-tint rounded-xl py-3">
                                                                    <div className="text-xl font-semibold">{item.v}</div>
                                                                    <div className="inv-muted text-[11px]">{item.l}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'hosts') {
                                    const hostPhoto1 = c.primary_photo || data.galleries[0]?.imagePath || data.coverUrl;
                                    const hostPhoto2 = c.secondary_photo || data.galleries[1]?.imagePath || slideMedia.photos[0] || data.coverUrl;
                                    const people = [
                                        c.primary_name ? { name: c.primary_name, detail: c.primary_detail || '', photo: hostPhoto1 } : null,
                                        data.isCoupleEvent && c.secondary_name ? { name: c.secondary_name, detail: c.secondary_detail || '', photo: hostPhoto2 } : null,
                                    ].filter((p): p is { name: string; detail: string; photo: string | null } => p !== null);

                                    const interludeA = data.galleries[1];
                                    const interludeB = data.galleries[0];

                                    if (isNewspaper) {
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-5 py-10">
                                                <div className="relative z-10 space-y-4">
                                                    <div className="flex items-center justify-between border-y border-black py-1 text-[10px] font-semibold uppercase tracking-wide">
                                                        <span>Koran Cerita Hari Ini</span>
                                                        <span className="tabular-nums">Hal. 03 • Profil Tokoh</span>
                                                    </div>
                                                    <div className="border border-black bg-white p-4">
                                                        <div className="text-center">
                                                            <div className="inv-muted text-[10px] font-bold uppercase tracking-widest">Rubrik Keluarga</div>
                                                            <h2 className="mt-1 text-2xl font-bold tracking-tight uppercase">{section.title}</h2>
                                                            {c.body && <p className="inv-muted mt-1.5 text-[11px] leading-relaxed">{c.body}</p>}
                                                        </div>
                                                        <div className={`mt-4 grid gap-4 border-t border-black pt-4 ${people.length > 1 ? 'grid-cols-2 divide-x divide-black' : ''}`}>
                                                            {people.map((person, pIdx) => (
                                                                <article key={person.name} className={pIdx === 1 ? 'pl-3' : ''}>
                                                                    {person.photo && (
                                                                        <figure className="border border-black bg-white p-1">
                                                                            <img src={person.photo} alt={person.name} loading="lazy" className="photo-tone-mono aspect-[3/4] w-full object-cover" />
                                                                            <figcaption className="inv-muted mt-1 text-[9px]">
                                                                                Gbr. 0{pIdx + 2} — {person.name}
                                                                            </figcaption>
                                                                        </figure>
                                                                    )}
                                                                    <h3 className="mt-2.5 text-base font-bold leading-snug uppercase">{person.name}</h3>
                                                                    {person.detail && <p className="inv-muted mt-1 text-[11px] leading-relaxed">{person.detail}</p>}
                                                                </article>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>
                                        );
                                    }

                                    if (isPhotobooth) {
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-12">
                                                <div className="relative z-10 space-y-5 text-center">
                                                    <div className="pb-receipt-head px-4 py-3">
                                                        <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">Frame 01 • {section.title}</div>
                                                        {c.body && <p className="inv-muted mt-1 text-xs leading-relaxed">{c.body}</p>}
                                                    </div>
                                                    <div className={`grid gap-4 ${people.length > 1 ? 'grid-cols-2' : 'mx-auto w-3/4'}`}>
                                                        {people.map((person, pIdx) => (
                                                            <div key={person.name} className={`pb-polaroid-card ${pIdx % 2 === 0 ? 'pb-tilt-l' : 'pb-tilt-r'}`}>
                                                                <span className="pb-tape" aria-hidden="true" />
                                                                {person.photo && (
                                                                    <div className="pb-photo-box aspect-[4/5] w-full overflow-hidden">
                                                                        <img src={person.photo} alt={person.name} loading="lazy" className="photo-tone-photobooth h-full w-full object-cover" />
                                                                    </div>
                                                                )}
                                                                <div className="mt-2.5 text-left">
                                                                    <div className="text-sm font-bold leading-tight text-[#18181b]">{person.name}</div>
                                                                    {person.detail && <div className="mt-0.5 text-[10px] leading-snug text-[#52525b]">{person.detail}</div>}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </section>
                                        );
                                    }

                                    return (
                                        <div key={section.sectionKey}>
                                            <section className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                                <SlidePhotoBackdrop
                                                    photos={slideMedia.photos}
                                                    scrimClass={scrimClass}
                                                    transitionStyle={slideMedia.transition}
                                                    depthClass={depthClass}
                                                />
                                                {isFresh ? (
                                                    <div data-cam={idx} className={`host-${layoutStyle} relative z-10 space-y-5 text-center ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                        <div data-reveal="1" className={`inv-surface inv-reveal ${elevClass} px-5 py-5`}>
                                                            <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                            {c.body && <p className="inv-muted mt-2 text-xs leading-relaxed">{c.body}</p>}
                                                        </div>
                                                        <div className={`grid gap-4 ${people.length > 1 ? 'grid-cols-2' : 'mx-auto w-3/5'}`}>
                                                            {people.map((person, pIdx) => (
                                                                <div key={person.name} data-reveal="1" className={`inv-reveal ${pIdx > 0 ? 'inv-reveal-d1' : ''} space-y-2.5`}>
                                                                    {person.photo && (
                                                                        <div className="host-photo">
                                                                            <img src={person.photo} alt={person.name} loading="lazy" />
                                                                        </div>
                                                                    )}
                                                                    <div className={`inv-surface ${elevClass} px-3 py-3`}>
                                                                        <div className="text-base font-semibold leading-snug">{person.name}</div>
                                                                        {person.detail && <div className="inv-muted mt-1 text-[11px] leading-relaxed">{person.detail}</div>}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div data-reveal="1" className={`${elevClass} inv-surface inv-reveal relative z-10 rounded-2xl px-6 py-8 text-center`}>
                                                        {hostPhoto1 && (
                                                            <div className="mx-auto mb-4 h-24 w-20 overflow-hidden rounded-t-full shadow-md ring-2 ring-crimson-700/20">
                                                                <img src={hostPhoto1} alt={data.title} className="h-full w-full object-cover" />
                                                            </div>
                                                        )}
                                                        <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                        {c.body && <p className="inv-muted mt-2.5 text-xs leading-relaxed">{c.body}</p>}
                                                        <div className="mt-6 space-y-5">
                                                            {c.primary_name && (
                                                                <div>
                                                                    <div className="text-2xl font-semibold tracking-tight">{c.primary_name}</div>
                                                                    {c.primary_detail && <div className="inv-muted mt-1 text-xs">{c.primary_detail}</div>}
                                                                </div>
                                                            )}
                                                            {data.isCoupleEvent && c.primary_name && c.secondary_name && (
                                                                <div className="flex items-center justify-center gap-3">
                                                                    <span className="h-px w-10 bg-current opacity-20" />
                                                                    <span className="inv-accent-text text-lg font-semibold">&amp;</span>
                                                                    <span className="h-px w-10 bg-current opacity-20" />
                                                                </div>
                                                            )}
                                                            {data.isCoupleEvent && c.secondary_name && (
                                                                <div>
                                                                    <div className="text-2xl font-semibold tracking-tight">{c.secondary_name}</div>
                                                                    {c.secondary_detail && <div className="inv-muted mt-1 text-xs">{c.secondary_detail}</div>}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </section>

                                            {interludeA && interludeB && (
                                                <section className="inv-slide relative flex flex-col justify-end overflow-hidden">
                                                    <img src={interludeA.imagePath} alt={interludeA.caption || data.title} loading="lazy" className="anim-cover-zoom absolute inset-0 h-full w-full object-cover" />
                                                    <div className="inv-cover-scrim absolute inset-0" />
                                                    <div className="relative z-10 flex items-end justify-between gap-4 px-6 pb-16 text-white">
                                                        <div>
                                                            <div className="text-xs font-medium text-white/80">{interludeA.caption || data.eventTypeName}</div>
                                                            <div className="mt-1 text-2xl font-semibold tracking-tight">{coverHeading}</div>
                                                        </div>
                                                        <div className="polaroid-card polaroid-tilt-r w-24 shrink-0">
                                                            <img src={interludeB.imagePath} alt="" className="h-24 w-full rounded-xs object-cover" />
                                                        </div>
                                                    </div>
                                                </section>
                                            )}
                                        </div>
                                    );
                                }

                                if (section.sectionKey === 'events' && data.events.length > 0) {
                                    if (isNewspaper) {
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-5 py-10">
                                                <div className="relative z-10 space-y-4">
                                                    <div className="flex items-center justify-between border-y border-black py-1 text-[10px] font-semibold uppercase tracking-wide">
                                                        <span>Koran Cerita Hari Ini</span>
                                                        <span className="tabular-nums">Hal. 05 • Agenda Resmi</span>
                                                    </div>
                                                    <div className="border-2 border-black bg-white p-4">
                                                        <div className="border-b-2 border-black pb-2 text-center">
                                                            <div className="inv-muted text-[10px] font-bold uppercase tracking-widest">Pengumuman Jadwal</div>
                                                            <h2 className="mt-0.5 text-xl font-bold uppercase">{c.heading || section.title}</h2>
                                                        </div>
                                                        <div className="pt-3">
                                                            <EventDateCalendar eventDate={data.events[0]?.eventDate || data.eventDate} layoutStyle={layoutStyle} />
                                                        </div>
                                                        <div className="divide-y divide-black">
                                                            {data.events.map((ev) => (
                                                                <article key={ev.id} className="space-y-2.5 py-4 first:pt-3 last:pb-1">
                                                                    <div className="flex items-start justify-between gap-2">
                                                                        <div>
                                                                            <h3 className="text-base font-bold uppercase">{ev.name}</h3>
                                                                            <div className="inv-muted text-[11px]">{formatDateId(ev.eventDate)}</div>
                                                                        </div>
                                                                        <span className="border border-black px-2 py-0.5 text-[10px] font-bold tabular-nums">
                                                                            {ev.startTime.slice(0, 5)}{ev.endTime ? ` - ${ev.endTime.slice(0, 5)}` : ''}
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-xs leading-relaxed">
                                                                        <div className="font-bold">{ev.venueName}</div>
                                                                        <div className="inv-muted">{ev.venueAddress}</div>
                                                                    </div>
                                                                    {ev.latitude !== null && ev.longitude !== null && (
                                                                        <div className="border border-black">
                                                                            <ThemeMap lat={ev.latitude} lng={ev.longitude} venueName={ev.venueName} mapUrl={ev.mapUrl} toneClass="map-tone-news" />
                                                                        </div>
                                                                    )}
                                                                    {ev.mapUrl && (
                                                                        <a href={ev.mapUrl} target="_blank" rel="noopener noreferrer" className="ui-news-btn block w-full py-2.5 text-center text-xs font-bold uppercase tracking-wider">
                                                                            Buka Peta Lokasi →
                                                                        </a>
                                                                    )}
                                                                    <div className="grid grid-cols-2 gap-2">
                                                                        <a
                                                                            href={buildGoogleCalendarUrl({
                                                                                uid: `${data.slug}-${ev.id}`,
                                                                                title: data.title,
                                                                                eventName: ev.name,
                                                                                eventDate: ev.eventDate,
                                                                                startTime: ev.startTime,
                                                                                endTime: ev.endTime,
                                                                                venueName: ev.venueName,
                                                                                venueAddress: ev.venueAddress,
                                                                                url: typeof window !== 'undefined' ? window.location.href : undefined,
                                                                            })}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="border border-black bg-white py-2 text-center text-[10px] font-bold uppercase tracking-wider text-black transition hover:bg-black hover:text-white"
                                                                        >
                                                                            Google Cal
                                                                        </a>
                                                                        <a
                                                                            href={`/api/calendar/${encodeURIComponent(data.isDemo ? data.theme.slug : data.slug)}?eventId=${ev.id}${data.isDemo ? '&demo=1' : ''}`}
                                                                            download
                                                                            className="whitespace-nowrap border border-black bg-white py-2 text-center text-[10px] font-bold uppercase tracking-wider text-black transition hover:bg-black hover:text-white"
                                                                        >
                                                                            Simpan .ics
                                                                        </a>
                                                                    </div>
                                                                </article>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>
                                        );
                                    }
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div data-cam={idx} className={`relative z-10 space-y-4 ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                <div data-reveal="1" className="inv-surface inv-reveal rounded-2xl px-5 py-4 text-center shadow-sm">
                                                    <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                    {c.heading && <h2 className="mt-1 text-xl font-semibold tracking-tight">{c.heading}</h2>}
                                                </div>
                                                <div data-reveal="1" className="inv-reveal">
                                                    <EventDateCalendar eventDate={data.events[0]?.eventDate || data.eventDate} layoutStyle={layoutStyle} />
                                                </div>
                                                {data.events.map((ev, eIdx) => (
                                                    <div key={ev.id} data-reveal="1" className={`${elevClass} inv-surface inv-reveal ${eIdx > 0 ? 'inv-reveal-d1' : ''} space-y-3 rounded-2xl p-5`}>
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div>
                                                                <h3 className="text-base font-semibold">{ev.name}</h3>
                                                                <div className="inv-muted mt-0.5 text-xs">{formatDateId(ev.eventDate)}</div>
                                                            </div>
                                                            <span className="inv-tint rounded-full px-3 py-1 text-[11px] font-medium tabular-nums">
                                                                {ev.startTime.slice(0, 5)}{ev.endTime ? ` - ${ev.endTime.slice(0, 5)}` : ''}
                                                            </span>
                                                        </div>
                                                        <div className="text-xs leading-relaxed">
                                                            <div className="font-semibold">{ev.venueName}</div>
                                                            <div className="inv-muted mt-0.5">{ev.venueAddress}</div>
                                                        </div>
                                                        {ev.latitude !== null && ev.longitude !== null && (
                                                            <ThemeMap
                                                                lat={ev.latitude}
                                                                lng={ev.longitude}
                                                                venueName={ev.venueName}
                                                                mapUrl={ev.mapUrl}
                                                                toneClass={mapTone}
                                                            />
                                                        )}
                                                        {ev.mapUrl && (
                                                            <a
                                                                href={ev.mapUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inv-accent-btn block w-full rounded-xl py-2.5 text-center text-xs font-medium"
                                                            >
                                                                Buka Google Maps
                                                            </a>
                                                        )}
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <a
                                                                href={buildGoogleCalendarUrl({
                                                                    uid: `${data.slug}-${ev.id}`,
                                                                    title: data.title,
                                                                    eventName: ev.name,
                                                                    eventDate: ev.eventDate,
                                                                    startTime: ev.startTime,
                                                                    endTime: ev.endTime,
                                                                    venueName: ev.venueName,
                                                                    venueAddress: ev.venueAddress,
                                                                    url: typeof window !== 'undefined' ? window.location.href : undefined,
                                                                })}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inv-border whitespace-nowrap rounded-xl border px-2 py-2 text-center text-[11px] font-medium transition hover:opacity-80"
                                                            >
                                                                Google Cal
                                                            </a>
                                                            <a
                                                                href={`/api/calendar/${encodeURIComponent(data.isDemo ? data.theme.slug : data.slug)}?eventId=${ev.id}${data.isDemo ? '&demo=1' : ''}`}
                                                                download
                                                                className="inv-border whitespace-nowrap rounded-xl border px-2 py-2 text-center text-[11px] font-medium transition hover:opacity-80"
                                                            >
                                                                Kalender .ics
                                                            </a>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'story' && (c.heading || c.body)) {
                                    if (isNewspaper) {
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-5 py-10">
                                                <div className="relative z-10 space-y-4">
                                                    <div className="flex items-center justify-between border-y border-black py-1 text-[10px] font-semibold uppercase tracking-wide">
                                                        <span>Koran Cerita Hari Ini</span>
                                                        <span className="tabular-nums">Hal. 04 • Laporan Khusus</span>
                                                    </div>
                                                    <article className="border border-black bg-white p-5">
                                                        <div className="inv-muted text-[10px] font-bold uppercase tracking-widest">{section.title}</div>
                                                        {c.heading && <h2 className="mt-1 text-2xl font-bold leading-tight uppercase">{c.heading}</h2>}
                                                        <div className="inv-muted mt-1 border-b border-black pb-2 text-[10px]">
                                                            Liputan Khusus {c.subheading ? `• ${c.subheading}` : ''}
                                                        </div>
                                                        {data.galleries[1] && (
                                                            <figure className="mt-3 border border-black p-1">
                                                                <img src={data.galleries[1].imagePath} alt={data.galleries[1].caption || data.title} loading="lazy" className="photo-tone-mono h-40 w-full object-cover" />
                                                                <figcaption className="inv-muted mt-1 text-[9px]">
                                                                    Arsip Redaksi — {data.galleries[1].caption || coverHeading}
                                                                </figcaption>
                                                            </figure>
                                                        )}
                                                        {c.body && (
                                                            <div className="news-columns-2 mt-3 text-xs leading-relaxed">
                                                                <p className="news-dropcap whitespace-pre-line">{c.body}</p>
                                                            </div>
                                                        )}
                                                    </article>
                                                </div>
                                            </section>
                                        );
                                    }
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div data-cam={idx} data-reveal="1" className={`${elevClass} inv-surface inv-reveal relative z-10 rounded-2xl p-6 ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                {c.heading && <h2 className="mt-1.5 text-xl font-semibold tracking-tight">{c.heading}</h2>}
                                                {c.subheading && <div className="inv-muted mt-0.5 text-xs">{c.subheading}</div>}
                                                {c.body && <p className="inv-muted mt-3 whitespace-pre-line text-sm leading-relaxed">{c.body}</p>}
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'gallery' && data.galleries.length > 0) {
                                    if (isNewspaper) {
                                        const leadPhoto = data.galleries[0];
                                        const restPhotos = data.galleries.slice(1);
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-5 py-10">
                                                <div className="relative z-10 space-y-4">
                                                    <div className="flex items-center justify-between border-y border-black py-1 text-[10px] font-semibold uppercase tracking-wide">
                                                        <span>Koran Cerita Hari Ini</span>
                                                        <span className="tabular-nums">Hal. 06 • Esai Foto</span>
                                                    </div>
                                                    <div className="border border-black bg-white p-4 space-y-3">
                                                        <div className="border-b border-black pb-2 text-center">
                                                            <h2 className="text-xl font-bold uppercase">{c.heading || section.title}</h2>
                                                        </div>
                                                        {leadPhoto && (
                                                            <button type="button" onClick={() => setLightboxUrl(leadPhoto.imagePath)} className="block w-full border border-black p-1 text-left">
                                                                <img src={leadPhoto.imagePath} alt={leadPhoto.caption || 'Foto utama'} loading="lazy" className="photo-tone-mono h-48 w-full object-cover" />
                                                                <div className="inv-muted mt-1 text-[9px]">Gbr. 01 — {leadPhoto.caption || coverHeading}</div>
                                                            </button>
                                                        )}
                                                        {restPhotos.length > 0 && (
                                                            <div className="grid grid-cols-2 gap-2.5">
                                                                {restPhotos.map((photo, rIdx) => (
                                                                    <button key={photo.id} type="button" onClick={() => setLightboxUrl(photo.imagePath)} className="border border-black p-1 text-left">
                                                                        <img src={photo.imagePath} alt={photo.caption || 'Foto galeri'} loading="lazy" className="photo-tone-mono aspect-[4/3] w-full object-cover" />
                                                                        <div className="inv-muted mt-1 truncate text-[9px]">
                                                                            Gbr. 0{rIdx + 2} — {photo.caption || 'Dokumentasi'}
                                                                        </div>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </section>
                                        );
                                    }

                                    if (isPhotobooth) {
                                        const stripPhotos = data.galleries.slice(0, 4);
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-12">
                                                <div className="relative z-10 space-y-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div>
                                                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-65">Photo Strip</div>
                                                            <h2 className="text-lg font-bold tracking-tight">{c.heading || section.title}</h2>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setPbMonoStrip((m) => !m)}
                                                            className="ui-mech-btn"
                                                        >
                                                            <span className="ui-mech-top px-3 py-1.5 text-[11px] font-semibold">
                                                                {pbMonoStrip ? 'Warna' : 'Filter B&W'}
                                                            </span>
                                                        </button>
                                                    </div>
                                                    <div className="pb-strip-sheet mx-auto max-w-[300px]">
                                                        <div className="space-y-2.5">
                                                            {stripPhotos.map((photo, pIdx) => (
                                                                <button
                                                                    key={photo.id}
                                                                    type="button"
                                                                    onClick={() => setLightboxUrl(photo.imagePath)}
                                                                    className="pb-photo-box group relative block w-full overflow-hidden bg-black text-left"
                                                                >
                                                                    <img
                                                                        src={photo.imagePath}
                                                                        alt={photo.caption || `Pose ${pIdx + 1}`}
                                                                        loading="lazy"
                                                                        className={`aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-105 ${
                                                                            pbMonoStrip ? 'photo-tone-mono' : 'photo-tone-photobooth'
                                                                        }`}
                                                                    />
                                                                    <span className="absolute right-2 bottom-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-semibold tabular-nums text-white">
                                                                        0{pIdx + 1}
                                                                    </span>
                                                                </button>
                                                            ))}
                                                        </div>
                                                        <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#d4d4d8] pt-2.5 text-[10px] font-bold uppercase tracking-wider text-[#18181b]">
                                                            <span>{coverHeading}</span>
                                                            <span className="tabular-nums opacity-60">{eventYear}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>
                                        );
                                    }

                                    if (is3dWorld) {
                                        const count = data.galleries.length;
                                        const active = deckIdx % count;
                                        const prev = (active - 1 + count) % count;
                                        const next = (active + 1) % count;
                                        return (
                                            <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-5 py-14">
                                                <SlidePhotoBackdrop
                                                    photos={slideMedia.photos}
                                                    scrimClass={scrimClass}
                                                    transitionStyle={slideMedia.transition}
                                                    depthClass="vel3d-depth-bg"
                                                />
                                                <div data-cam={idx} className="vel3d-scene relative z-10 space-y-6">
                                                    <div className="inv-surface rounded-2xl px-5 py-3.5 text-center shadow-lg">
                                                        <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                        {c.heading && <h2 className="mt-0.5 text-lg font-semibold">{c.heading}</h2>}
                                                    </div>

                                                    <div className="stage3d-deck">
                                                        {data.galleries.map((photo, pIdx) => {
                                                            let slotClass = 'stage3d-deck-hidden';
                                                            if (pIdx === active) {
                                                                slotClass = 'stage3d-deck-center';
                                                            } else if (pIdx === prev && count > 1) {
                                                                slotClass = 'stage3d-deck-left';
                                                            } else if (pIdx === next && count > 2) {
                                                                slotClass = 'stage3d-deck-right';
                                                            }
                                                            return (
                                                                <button
                                                                    key={photo.id}
                                                                    type="button"
                                                                    onClick={() => (pIdx === active ? setLightboxUrl(photo.imagePath) : setDeckIdx(pIdx))}
                                                                    className={`stage3d-deck-item ${slotClass}`}
                                                                >
                                                                    <img src={photo.imagePath} alt={photo.caption || 'Foto galeri 3D'} loading="lazy" className="h-full w-full object-cover" />
                                                                    {photo.caption && (
                                                                        <span className="absolute right-2.5 bottom-2.5 left-2.5 rounded-lg bg-black/75 px-2.5 py-1 text-center text-[11px] font-medium text-white">
                                                                            {photo.caption}
                                                                        </span>
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>

                                                    {count > 1 && (
                                                        <div className="flex items-center justify-center gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeckIdx((d) => (d - 1 + count) % count)}
                                                                className="inv-surface rounded-full px-4 py-2 text-xs font-semibold shadow-md"
                                                            >
                                                                ← Sebelumnya
                                                            </button>
                                                            <span className="text-xs font-semibold tabular-nums text-white/80">
                                                                {active + 1} / {count}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeckIdx((d) => (d + 1) % count)}
                                                                className="inv-accent-btn rounded-full px-4 py-2 text-xs font-semibold shadow-md"
                                                            >
                                                                Berikutnya →
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </section>
                                        );
                                    }

                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div className="relative z-10 space-y-5">
                                                <div data-reveal="1" className="inv-surface inv-reveal rounded-2xl px-5 py-3.5 text-center shadow-sm">
                                                    <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                    {c.heading && <h2 className="mt-0.5 text-lg font-semibold">{c.heading}</h2>}
                                                </div>
                                                <div data-reveal="1" className="inv-reveal inv-reveal-d1">
                                                    <GallerySlideshow
                                                        photos={data.galleries}
                                                        layoutStyle={layoutStyle}
                                                        onOpenLightbox={setLightboxUrl}
                                                    />
                                                </div>
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'gifts' && data.allowDigitalGift && data.gifts.length > 0) {
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div data-cam={idx} data-reveal="1" className={`${elevClass} inv-surface inv-reveal relative z-10 space-y-4 rounded-2xl p-6 text-center ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                {c.body && <p className="inv-muted text-xs leading-relaxed">{c.body}</p>}
                                                <div className="space-y-3 pt-2 text-left">
                                                    {data.gifts.map((gift) => (
                                                        <div key={gift.id} className="inv-tint rounded-xl p-4">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div>
                                                                    <div className="text-xs font-semibold">{gift.providerName}</div>
                                                                    <div className="mt-0.5 text-sm font-semibold tabular-nums">{gift.accountNumber}</div>
                                                                    <div className="inv-muted text-[11px]">a.n. {gift.accountHolder}</div>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => copyText(gift.accountNumber, `gift-${gift.id}`)}
                                                                    className={`${isNewspaper ? 'ui-news-btn px-3 py-1.5 text-xs font-bold uppercase' : 'inv-accent-btn rounded-lg px-3 py-1.5 text-xs font-medium'} ui-burst-target shrink-0 ${burstKey === `gift-${gift.id}` ? 'ui-burst-active' : ''}`}
                                                                >
                                                                    {copiedKey === `gift-${gift.id}` ? 'Tersalin ✓' : 'Salin'}
                                                                </button>
                                                            </div>
                                                            {gift.qrisImagePath && (
                                                                <img src={gift.qrisImagePath} alt={`QRIS ${gift.providerName}`} className="mx-auto mt-3 h-40 w-40 rounded-lg bg-white p-1.5 object-contain" />
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'rsvp' && data.allowRsvp) {
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div data-cam={idx} data-reveal="1" className={`${isNewspaper ? 'news-coupon-box bg-white' : `${elevClass} inv-surface rounded-2xl`} inv-reveal relative z-10 space-y-5 p-6 ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                <div className="text-center">
                                                    <div className="inv-accent-text text-xs font-semibold uppercase tracking-wide">
                                                        {isNewspaper ? 'Kupon Guntingan • Konfirmasi Kehadiran' : section.title}
                                                    </div>
                                                    {c.heading && <h2 className="mt-1 text-xl font-semibold tracking-tight">{c.heading}</h2>}
                                                </div>

                                                {!data.isPreview && (
                                                    <form onSubmit={submitRsvp} className="space-y-3.5">
                                                        <div>
                                                            <label className="inv-muted mb-1 block text-[11px] font-medium">Nama Tamu</label>
                                                            <div className="ui-ink-field">
                                                                <input value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} required placeholder="Tulis nama lengkap" className="inv-border w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none" />
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="inv-muted mb-1 block text-[11px] font-medium">Status Kehadiran</label>
                                                            <div className="rsvp-seg-track">
                                                                <span className={`rsvp-seg-glider ${rsvpStatus === 'declined' ? 'rsvp-seg-glider-right' : ''}`} aria-hidden="true" />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setRsvpStatus('attending')}
                                                                    className={`rsvp-seg-btn ${rsvpStatus === 'attending' ? 'rsvp-seg-btn-active' : ''}`}
                                                                >
                                                                    Hadir
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setRsvpStatus('declined')}
                                                                    className={`rsvp-seg-btn ${rsvpStatus === 'declined' ? 'rsvp-seg-btn-active' : ''}`}
                                                                >
                                                                    Berhalangan
                                                                </button>
                                                            </div>
                                                        </div>
                                                        {rsvpStatus === 'attending' && (
                                                            <div className="grid grid-cols-2 gap-2.5">
                                                                <div>
                                                                    <label className="inv-muted mb-1 block text-[11px] font-medium">Jumlah Tamu Hadir</label>
                                                                    <input
                                                                        type="number"
                                                                        min={1}
                                                                        max={data.guest?.quota ?? 10}
                                                                        value={rsvpCount}
                                                                        onChange={(e) => setRsvpCount(Math.max(1, Number(e.target.value) || 1))}
                                                                        required
                                                                        className="inv-border w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm tabular-nums"
                                                                    />
                                                                </div>
                                                                {data.events.length > 0 && (
                                                                    <div>
                                                                        <label className="inv-muted mb-1 block text-[11px] font-medium">Pilih Sesi</label>
                                                                        <select value={rsvpSession} onChange={(e) => setRsvpSession(e.target.value)} className="ui-select inv-border w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm">
                                                                            <option value="">Semua sesi</option>
                                                                            {data.events.map((ev) => (
                                                                                <option key={ev.id} value={ev.name}>{ev.name}</option>
                                                                            ))}
                                                                        </select>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <label className="inv-muted mb-1 block text-[11px] font-medium">Catatan Singkat (Opsional)</label>
                                                            <input value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} placeholder="Misal: Datang bersama keluarga" className="inv-border w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm" />
                                                        </div>
                                                        {rsvpFeedback && <div className="inv-accent-text text-xs font-medium">{rsvpFeedback}</div>}
                                                        {isNewspaper ? (
                                                            <button type="submit" className="ui-news-btn w-full py-2.5 text-xs font-bold uppercase tracking-wider">
                                                                Kirim Konfirmasi →
                                                            </button>
                                                        ) : isPhotobooth ? (
                                                            <button type="submit" className="ui-mech-btn w-full">
                                                                <span className="ui-mech-top block w-full py-2.5 text-sm font-semibold">Simpan Konfirmasi</span>
                                                            </button>
                                                        ) : (
                                                            <button type="submit" className="inv-accent-btn w-full rounded-xl py-2.5 text-sm font-medium">
                                                                Simpan Konfirmasi
                                                            </button>
                                                        )}
                                                    </form>
                                                )}

                                                {(data.isDemo || (rsvpToken && data.allowQrCheckin)) && (
                                                    <GuestQrCard token={rsvpToken || 'DEMO0TIKET01'} guestName={rsvpName || data.guestName || 'Tamu Undangan'} />
                                                )}

                                                {(data.isDemo || rsvpConfirmedStatus === 'attending') && (
                                                    <GuestStoryCard
                                                        slug={data.isDemo ? data.theme.slug : data.slug}
                                                        isDemo={data.isDemo}
                                                        guestToken={storyGuestToken}
                                                        guestName={rsvpName || data.guestName || 'Budi Santoso'}
                                                        sessionLabel={rsvpSession || null}
                                                    />
                                                )}
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'wishes') {
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                            />
                                            <div data-cam={idx} data-reveal="1" className={`${isNewspaper ? 'news-coupon-box bg-white' : `${elevClass} inv-surface rounded-2xl`} inv-reveal relative z-10 space-y-5 p-6 ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                <div className="text-center">
                                                    <div className="inv-accent-text text-xs font-semibold uppercase tracking-wide">
                                                        {isNewspaper ? 'Surat Pembaca • Ucapan & Doa' : section.title}
                                                    </div>
                                                    {c.heading && <h2 className="mt-1 text-xl font-semibold tracking-tight">{c.heading}</h2>}
                                                </div>

                                                {!data.isPreview && (
                                                    hasWished ? (
                                                        <div className="inv-tint rounded-xl px-4 py-3 text-center text-xs leading-relaxed">
                                                            Terima kasih, ucapan dan doamu sudah tercatat. Setiap penerima hanya dapat mengirim satu ucapan.
                                                        </div>
                                                    ) : (
                                                        <form onSubmit={submitWish} className="space-y-3">
                                                            <div className="ui-ink-field">
                                                                <input value={wishName} onChange={(e) => setWishName(e.target.value)} required placeholder="Nama Anda" className="inv-border w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none" />
                                                            </div>
                                                            <textarea value={wishMessage} onChange={(e) => setWishMessage(e.target.value)} rows={2} required placeholder="Tulis ucapan atau doa..." className="inv-border w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm" />
                                                            {wishFeedback && <div className="inv-accent-text text-xs font-medium">{wishFeedback}</div>}
                                                            {isNewspaper ? (
                                                                <button type="submit" className="ui-news-btn w-full py-2.5 text-xs font-bold uppercase tracking-wider">
                                                                    Kirim Surat Pembaca →
                                                                </button>
                                                            ) : isPhotobooth ? (
                                                                <button type="submit" className="ui-mech-btn w-full">
                                                                    <span className="ui-mech-top block w-full py-2.5 text-sm font-semibold">Kirim Ucapan</span>
                                                                </button>
                                                            ) : (
                                                                <button type="submit" className="inv-accent-btn w-full rounded-xl py-2.5 text-sm font-medium">
                                                                    Kirim Ucapan
                                                                </button>
                                                            )}
                                                        </form>
                                                    )
                                                )}

                                                {wishes.length > 0 && (
                                                    <div className="space-y-3 border-t inv-border pt-4">
                                                        {(showAllWishes ? wishes : wishes.slice(0, 8)).map((wish) => (
                                                            <div key={wish.id} className="inv-tint rounded-xl p-3.5 text-sm">
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span className="font-semibold">{wish.senderName}</span>
                                                                    <span className="inv-muted text-[11px]">{wish.createdAt}</span>
                                                                </div>
                                                                <p className="inv-muted mt-1 text-xs leading-relaxed">{wish.message}</p>
                                                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                                                    {Object.entries(ALLOWED_EMOJIS).map(([k, ch]) => (
                                                                        <button
                                                                            key={k}
                                                                            type="button"
                                                                            onClick={() => toggleReaction(wish.id, k)}
                                                                            className={`ui-burst-target inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition active:scale-95 ${
                                                                                wish.activeEmojis.includes(k) ? 'inv-accent-btn' : 'inv-surface shadow-sm'
                                                                            } ${burstKey === `react-${wish.id}-${k}` ? 'ui-burst-active' : ''}`}
                                                                        >
                                                                            <span>{ch}</span>
                                                                            {(wish.reactionCounts[k] || 0) > 0 && (
                                                                                <span className="text-[11px] tabular-nums">{wish.reactionCounts[k]}</span>
                                                                            )}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {wishes.length > 8 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowAllWishes((v) => !v)}
                                                                className="inv-border inv-muted w-full rounded-xl border py-2.5 text-xs font-medium transition hover:opacity-90 active:scale-[0.99]"
                                                            >
                                                                {showAllWishes ? 'Tampilkan lebih sedikit' : `Lihat semua ucapan (${wishes.length})`}
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </section>
                                    );
                                }

                                if (section.sectionKey === 'closing' && (c.heading || c.body)) {
                                    return (
                                        <section key={section.sectionKey} className="inv-slide relative flex flex-col justify-center overflow-hidden px-6 py-14">
                                            <SlidePhotoBackdrop
                                                photos={slideMedia.photos}
                                                scrimClass={scrimClass}
                                                transitionStyle={slideMedia.transition}
                                                depthClass={depthClass}
                                                featherBottom={false}
                                            />
                                            <div data-cam={idx} data-reveal="1" className={`${elevClass} inv-surface inv-reveal relative z-10 rounded-2xl px-6 py-10 text-center ${is3dWorld ? 'vel3d-scene' : ''}`}>
                                                <div className="inv-accent-text text-xs font-semibold">{section.title}</div>
                                                {c.heading && <h2 className="mt-2 text-2xl font-semibold tracking-tight">{c.heading}</h2>}
                                                {c.body && <p className="inv-muted mt-3 whitespace-pre-line text-sm leading-relaxed">{c.body}</p>}
                                                <div className="mt-6 text-lg font-semibold">{coverHeading}</div>
                                                {data.showBranding && (
                                                    <div className="inv-muted mt-8 flex flex-col items-center gap-2 border-t inv-border pt-6 text-xs">
                                                        <span>Dibuat dengan</span>
                                                        <Link href="/" className="opacity-95 hover:opacity-100">
                                                            <BrandLogo variant={isDark ? 'light' : 'crimson'} size="sm" />
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>
                                        </section>
                                    );
                                }

                                return null;
                            })(),
                        }));
                        const validEntries = rawEntries.filter((entry) => entry.node !== null);
                        if (isBookMode) {
                            return (
                                <div data-content-start className="h-[100dvh] w-full overflow-hidden bg-[var(--inv-bg)]">
                                    <BookFlipStage
                                        pages={validEntries.map((e) => e.node)}
                                        pageLabels={validEntries.map((e) => e.label)}
                                        soundEnabled={bookSoundEnabled}
                                        onToggleSound={() => setBookSoundEnabled((v) => !v)}
                                    />
                                </div>
                            );
                        }
                        return (
                            <div data-content-start className="bg-[var(--inv-bg)]">
                                {validEntries.map((entry) => entry.node)}
                            </div>
                        );
                    })()}
                </div>

                {lightboxUrl && (
                    <div onClick={() => setLightboxUrl('')} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
                        <img src={lightboxUrl} alt="Foto diperbesar" className="max-h-[85vh] max-w-full rounded-xl object-contain" />
                    </div>
                )}
            </div>
        </div>
    );
}
