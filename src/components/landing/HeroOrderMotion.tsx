'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
    Check,
    CheckCheck,
    ChevronLeft,
    MapPin,
    Phone,
    Search,
    Send,
    ShieldCheck,
    Video,
} from 'lucide-react';

export interface OrderMotionSlide {
    label: string;
    image: string;
    url: string;
    priceLabel: string;
}

interface HeroOrderMotionProps {
    step: number;
    durationMs: number;
    slides: OrderMotionSlide[];
}

const STEP_META = [
    { key: 'tema', label: 'Tema' },
    { key: 'detail', label: 'Detail' },
    { key: 'qris', label: 'QRIS' },
    { key: 'kirim', label: 'Kirim' },
];

const TYPE_TITLE = 'Raka & Naya';
const TYPE_SLUG = 'rakanaya';
const TYPE_DATE = 'Sabtu, 14 Nov 2026';
const TYPE_VENUE = 'Pendopo Ciumbuleuit, Bandung';

function useTypewriter(
    text: string,
    active: boolean,
    delayMs: number,
    speedMs: number,
    reduceMotion: boolean | null,
): string {
    const [count, setCount] = useState(reduceMotion ? text.length : 0);

    useEffect(() => {
        if (!active) {
            setCount(0);
            return;
        }
        if (reduceMotion) {
            setCount(text.length);
            return;
        }
        setCount(0);
        let intervalId = 0;
        const startId = window.setTimeout(() => {
            intervalId = window.setInterval(() => {
                setCount((prev) => {
                    if (prev >= text.length) {
                        window.clearInterval(intervalId);
                        return prev;
                    }
                    return prev + 1;
                });
            }, speedMs);
        }, delayMs);
        return () => {
            window.clearTimeout(startId);
            window.clearInterval(intervalId);
        };
    }, [active, delayMs, reduceMotion, speedMs, text]);

    return text.slice(0, count);
}

function IosStatusBar({ dark }: { dark?: boolean }) {
    const ink = dark ? 'text-white' : 'text-zinc-900';
    return (
        <div className={`relative z-20 mt-[10px] flex h-[21px] shrink-0 items-center justify-between px-[22px] ${ink}`}>
            <span className="text-[10.5px] font-semibold leading-none tracking-tight tabular-nums">
                12:29
            </span>
            <span className="flex items-center gap-[5px]">
                <svg viewBox="0 0 18 12" className="h-[9.5px] w-[14px] fill-current" aria-hidden="true">
                    <rect x="0" y="8" width="3" height="4" rx="0.8" />
                    <rect x="4.5" y="5.5" width="3" height="6.5" rx="0.8" />
                    <rect x="9" y="3" width="3" height="9" rx="0.8" />
                    <rect x="13.5" y="0.5" width="3" height="11.5" rx="0.8" />
                </svg>
                <svg viewBox="0 0 16 12" className="h-[9.5px] w-[12.5px] fill-current" aria-hidden="true">
                    <path d="M8 9.2a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Zm0-3.8c1.9 0 3.6.7 4.9 1.9l-1.3 1.3A5 5 0 0 0 8 7.2c-1.4 0-2.7.5-3.6 1.4L3.1 7.3A6.9 6.9 0 0 1 8 5.4Zm0-3.9c2.9 0 5.5 1.1 7.5 2.9l-1.3 1.3A8.9 8.9 0 0 0 8 3.3a8.9 8.9 0 0 0-6.2 2.4L.5 4.4A10.8 10.8 0 0 1 8 1.5Z" />
                </svg>
                <svg viewBox="0 0 25 12" className="h-[10px] w-[20px]" aria-hidden="true">
                    <rect x="0.75" y="1" width="20.5" height="10" rx="2.6" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
                    <rect x="2.6" y="2.8" width="15" height="6.4" rx="1.4" fill="currentColor" />
                    <path d="M23 4.2v3.6a1.5 1.5 0 0 0 0-3.6Z" fill="currentColor" fillOpacity="0.45" />
                </svg>
            </span>
        </div>
    );
}

function AnchoredTap({
    delay,
    reduceMotion,
}: {
    delay: number;
    reduceMotion: boolean | null;
}) {
    if (reduceMotion) {
        return null;
    }
    return (
        <motion.span
            initial={{ opacity: 0, scale: 1.5, x: 18, y: 20 }}
            animate={{
                opacity: [0, 1, 1, 0],
                scale: [1.5, 1, 0.72, 1.05],
                x: [18, 0, 0, 0],
                y: [20, 0, 0, 0],
            }}
            transition={{
                delay,
                duration: 0.95,
                times: [0, 0.42, 0.68, 1],
                ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-40 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-crimson-700/85 shadow-lg"
        >
            <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 2.4], opacity: [0.9, 0] }}
                transition={{ delay: delay + 0.52, duration: 0.5, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border-2 border-crimson-700"
            />
        </motion.span>
    );
}

function QrisMatrixSvg() {
    return (
        <svg viewBox="0 0 120 120" className="h-[132px] w-[132px]" aria-hidden="true">
            <rect width="120" height="120" rx="6" fill="#ffffff" />
            <rect x="8" y="8" width="28" height="28" rx="3" fill="none" stroke="#18181b" strokeWidth="5" />
            <rect x="16" y="16" width="12" height="12" rx="1.5" fill="#851b2b" />
            <rect x="84" y="8" width="28" height="28" rx="3" fill="none" stroke="#18181b" strokeWidth="5" />
            <rect x="92" y="16" width="12" height="12" rx="1.5" fill="#18181b" />
            <rect x="8" y="84" width="28" height="28" rx="3" fill="none" stroke="#18181b" strokeWidth="5" />
            <rect x="16" y="92" width="12" height="12" rx="1.5" fill="#18181b" />
            <rect x="44" y="8" width="7" height="7" fill="#18181b" />
            <rect x="56" y="8" width="12" height="7" fill="#18181b" />
            <rect x="72" y="14" width="7" height="14" fill="#18181b" />
            <rect x="44" y="22" width="14" height="7" fill="#18181b" />
            <rect x="44" y="36" width="7" height="14" fill="#18181b" />
            <rect x="58" y="36" width="12" height="7" fill="#851b2b" />
            <rect x="74" y="42" width="7" height="14" fill="#18181b" />
            <rect x="8" y="46" width="14" height="7" fill="#18181b" />
            <rect x="28" y="46" width="8" height="8" fill="#18181b" />
            <rect x="8" y="60" width="7" height="14" fill="#18181b" />
            <rect x="22" y="60" width="16" height="7" fill="#18181b" />
            <rect x="46" y="52" width="22" height="22" rx="3" fill="#851b2b" />
            <rect x="53" y="59" width="8" height="8" rx="1.5" fill="#ffffff" />
            <rect x="76" y="62" width="12" height="7" fill="#18181b" />
            <rect x="96" y="46" width="16" height="7" fill="#18181b" />
            <rect x="90" y="60" width="7" height="16" fill="#18181b" />
            <rect x="103" y="64" width="9" height="22" fill="#18181b" />
            <rect x="44" y="84" width="14" height="7" fill="#18181b" />
            <rect x="64" y="84" width="7" height="14" fill="#18181b" />
            <rect x="78" y="84" width="14" height="7" fill="#18181b" />
            <rect x="44" y="98" width="7" height="14" fill="#18181b" />
            <rect x="58" y="103" width="18" height="9" fill="#18181b" />
            <rect x="82" y="98" width="12" height="14" fill="#18181b" />
            <rect x="100" y="98" width="12" height="14" fill="#18181b" />
        </svg>
    );
}

export function HeroOrderMotion({ step, durationMs, slides }: HeroOrderMotionProps) {
    const reduceMotion = useReducedMotion();
    const safeStep = ((step % 4) + 4) % 4;

    const primarySlide = slides[0] ?? {
        label: 'Pita Merah',
        image: '/images/demo/couple-editorial-1.jpg',
        url: '#tema',
        priceLabel: 'Rp 99.000',
    };
    const gridSlides = [0, 1, 2, 3].map((i) => slides[i % Math.max(slides.length, 1)] ?? primarySlide);

    const [themePicked, setThemePicked] = useState(false);
    const [photoEnabled, setPhotoEnabled] = useState(false);
    const [paid, setPaid] = useState(false);
    const [islandExpanded, setIslandExpanded] = useState(false);
    const [sent, setSent] = useState(false);
    const [readBlue, setReadBlue] = useState(false);
    const [timerSec, setTimerSec] = useState(58);

    const typedTitle = useTypewriter(TYPE_TITLE, safeStep === 1, 220, 70, reduceMotion);
    const typedSlug = useTypewriter(TYPE_SLUG, safeStep === 1, 980, 56, reduceMotion);
    const dateVisible = safeStep === 1 && (Boolean(reduceMotion) || typedTitle.length >= 6);

    useEffect(() => {
        setThemePicked(Boolean(reduceMotion));
        if (safeStep !== 0 || reduceMotion) return;
        const id = window.setTimeout(() => setThemePicked(true), 1150);
        return () => window.clearTimeout(id);
    }, [reduceMotion, safeStep]);

    useEffect(() => {
        setPhotoEnabled(Boolean(reduceMotion));
        if (safeStep !== 1 || reduceMotion) return;
        const id = window.setTimeout(() => setPhotoEnabled(true), 1850);
        return () => window.clearTimeout(id);
    }, [reduceMotion, safeStep]);

    useEffect(() => {
        setPaid(Boolean(reduceMotion));
        setIslandExpanded(false);
        setTimerSec(58);
        if (safeStep !== 2 || reduceMotion) return;
        const tick = window.setInterval(() => setTimerSec((s) => Math.max(0, s - 1)), 1000);
        const t1 = window.setTimeout(() => setIslandExpanded(true), 1250);
        const t2 = window.setTimeout(() => setPaid(true), 1650);
        return () => {
            window.clearInterval(tick);
            window.clearTimeout(t1);
            window.clearTimeout(t2);
        };
    }, [reduceMotion, safeStep]);

    useEffect(() => {
        setSent(Boolean(reduceMotion));
        setReadBlue(Boolean(reduceMotion));
        if (safeStep !== 3 || reduceMotion) return;
        const t1 = window.setTimeout(() => setSent(true), 880);
        const t2 = window.setTimeout(() => setReadBlue(true), 1920);
        return () => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
        };
    }, [reduceMotion, safeStep]);

    const enter = reduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 };
    const exit = reduceMotion ? { opacity: 0, x: 0 } : { opacity: 0, x: -24 };

    return (
        <div className={`relative flex h-full w-full flex-col overflow-hidden ${safeStep === 3 ? 'bg-[#075e54]' : 'bg-white'} text-[#18181b]`}>
            <AnimatePresence>
                {safeStep === 2 && islandExpanded && (
                    <motion.div
                        key="dynamic-island-live"
                        initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, width: 80, height: 21, borderRadius: 9999 }}
                        animate={{ opacity: 1, width: 242, height: 48, borderRadius: 24 }}
                        exit={{ opacity: 0, width: 80, height: 21, borderRadius: 9999 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className="pointer-events-none absolute top-[9px] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 overflow-hidden bg-[#050507] px-3 text-white shadow-2xl ring-1 ring-white/15"
                    >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                            <Check className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1 leading-tight">
                            <div className="truncate text-[10px] font-semibold">QRIS Lunas • Cerita Hari Ini</div>
                            <div className="truncate text-[8.5px] text-emerald-300 tabular-nums">{primarySlide.priceLabel} diterima</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <IosStatusBar dark={safeStep === 3} />

            <div className={`relative z-20 mt-[10px] shrink-0 px-4 pb-2 ${safeStep === 3 ? 'bg-[#075e54]' : 'bg-white'}`}>
                <div className="grid grid-cols-4 gap-1.5">
                    {STEP_META.map((item, idx) => (
                        <div key={item.key} className={`h-[3px] overflow-hidden rounded-full ${safeStep === 3 ? 'bg-white/25' : 'bg-crimson-700/15'}`}>
                            {idx < safeStep ? (
                                <div className={`h-full w-full rounded-full ${safeStep === 3 ? 'bg-white' : 'bg-crimson-700'}`} />
                            ) : idx === safeStep ? (
                                <motion.div
                                    key={`ae-bar-${safeStep}-${durationMs}`}
                                    initial={{ scaleX: reduceMotion ? 1 : 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ duration: Math.max(durationMs / 1000, 0.8), ease: 'linear' }}
                                    className={`h-full w-full origin-left rounded-full ${safeStep === 3 ? 'bg-white' : 'bg-crimson-700'}`}
                                />
                            ) : (
                                <div className="h-full w-0" />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="relative min-h-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false}>
                    {safeStep === 0 && (
                        <motion.div
                            key="real-step-0"
                            initial={enter}
                            animate={{ opacity: 1, x: 0 }}
                            exit={exit}
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute inset-0 flex flex-col bg-white px-3 pt-1 pb-6"
                        >
                            <div className="flex items-center justify-between">
                                <div className="text-[11px] font-bold tracking-tight text-crimson-700">Cerita Hari Ini</div>
                                <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[8px] font-semibold text-crimson-700">
                                    Katalog
                                </span>
                            </div>

                            <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-cream-300 bg-cream-50 px-2.5 py-1.5 text-[9px] text-cocoa-400">
                                <Search className="h-3 w-3 shrink-0" />
                                <span>Cari tema pernikahan...</span>
                            </div>

                            <div className="mt-2 flex gap-1 overflow-hidden">
                                {['Semua', 'Pernikahan', 'Ultah'].map((chip, i) => (
                                    <span
                                        key={chip}
                                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[8px] font-semibold ${
                                            i === 1 ? 'bg-crimson-700 text-white' : 'bg-crimson-50 text-cocoa-600'
                                        }`}
                                    >
                                        {chip}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-2.5 grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2">
                                {gridSlides.map((slide, idx) => {
                                    const active = idx === 0 && themePicked;
                                    return (
                                        <motion.div
                                            key={`${slide.label}-${idx}`}
                                            animate={{
                                                opacity: idx === 0 || !themePicked ? 1 : 0.62,
                                                scale: active ? 1.03 : 1,
                                            }}
                                            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                                            className={`relative flex min-h-0 flex-col overflow-hidden rounded-xl bg-white shadow-sm ${
                                                active ? 'ring-2 ring-crimson-700 shadow-md' : 'border border-cream-300'
                                            }`}
                                        >
                                            <div className="relative min-h-0 flex-1 overflow-hidden">
                                                <img src={slide.image} alt={slide.label} className="h-full w-full object-cover" />
                                                {active && (
                                                    <motion.span
                                                        initial={reduceMotion ? { scale: 1 } : { scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                                                        className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-crimson-700 text-white shadow"
                                                    >
                                                        <Check className="h-3 w-3" />
                                                    </motion.span>
                                                )}
                                                {idx === 0 && <AnchoredTap delay={0.55} reduceMotion={reduceMotion} />}
                                            </div>
                                            <div className="shrink-0 px-1.5 py-1">
                                                <div className="truncate text-[8.5px] font-semibold text-cocoa-900">{slide.label}</div>
                                                <div className="text-[8px] font-bold tabular-nums text-crimson-700">{slide.priceLabel}</div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            <motion.div
                                animate={themePicked && !reduceMotion ? { scale: [1, 0.96, 1] } : { scale: 1 }}
                                transition={{ delay: 0.18, duration: 0.3 }}
                                className="mt-2.5 shrink-0 rounded-xl bg-crimson-700 py-2.5 text-center text-[10px] font-semibold text-white shadow-md"
                            >
                                {themePicked ? `Pakai Tema ${primarySlide.label}` : 'Pilih Tema Favoritmu'}
                            </motion.div>
                        </motion.div>
                    )}

                    {safeStep === 1 && (
                        <motion.div
                            key="real-step-1"
                            initial={enter}
                            animate={{ opacity: 1, x: 0 }}
                            exit={exit}
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute inset-0 flex flex-col bg-[#fdf5f6] px-3 pt-1 pb-6"
                        >
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-0.5 text-[9.5px] font-semibold text-cocoa-700">
                                    <ChevronLeft className="h-3 w-3" />
                                    Buat Undangan
                                </span>
                                <span className="rounded-full bg-white px-2 py-0.5 text-[8px] font-semibold text-crimson-700 shadow-sm">
                                    Langkah 2/4
                                </span>
                            </div>

                            <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-cream-300 bg-white p-2.5 shadow-sm">
                                <img src={primarySlide.image} alt="" className="h-11 w-9 shrink-0 rounded-lg object-cover" />
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-[10px] font-semibold text-cocoa-900">Tema {primarySlide.label}</div>
                                    <div className="text-[8.5px] font-bold tabular-nums text-crimson-700">{primarySlide.priceLabel}</div>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[8px] font-semibold text-emerald-700">
                                    Terpilih
                                </span>
                            </div>

                            <div className="mt-2.5 flex flex-1 flex-col justify-between rounded-2xl border border-cream-300 bg-white p-3 shadow-sm">
                                <div className="space-y-2.5">
                                    <div>
                                        <div className="mb-1 text-[8px] font-medium text-cocoa-500">Judul Acara</div>
                                        <div className="flex h-8 items-center rounded-lg border border-crimson-700/50 bg-white px-2.5 text-[11px] font-semibold text-cocoa-900">
                                            <span>{typedTitle}</span>
                                            <motion.span
                                                animate={{ opacity: [1, 0, 1] }}
                                                transition={{ duration: 0.7, repeat: Infinity }}
                                                className="ml-0.5 inline-block h-3.5 w-[1.5px] bg-crimson-700"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <div className="mb-1 flex items-center justify-between text-[8px]">
                                            <span className="font-medium text-cocoa-500">Alamat Tautan</span>
                                            {typedSlug.length >= TYPE_SLUG.length && (
                                                <motion.span
                                                    initial={reduceMotion ? { scale: 1 } : { scale: 0.6, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="font-semibold text-emerald-700"
                                                >
                                                    Tersedia ✓
                                                </motion.span>
                                            )}
                                        </div>
                                        <div className="flex h-8 items-center overflow-hidden rounded-lg border border-cream-300 bg-cream-50 px-2.5 text-[9px] text-cocoa-600">
                                            <span className="truncate">ceritahariini.my.id/</span>
                                            <span className="font-semibold text-crimson-700">{typedSlug}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="mb-1 text-[8px] font-medium text-cocoa-500">Tanggal Acara</div>
                                        <div className="flex h-8 items-center rounded-lg border border-cream-300 bg-cream-50 px-2.5 text-[10px] font-medium text-cocoa-900">
                                            {dateVisible ? (
                                                <motion.span initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                                                    {TYPE_DATE}
                                                </motion.span>
                                            ) : (
                                                <span className="text-cocoa-400">Pilih tanggal...</span>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="mb-1 text-[8px] font-medium text-cocoa-500">Lokasi Acara</div>
                                        <div className="flex h-8 items-center gap-1.5 rounded-lg border border-cream-300 bg-cream-50 px-2.5 text-[9.5px] font-medium text-cocoa-800">
                                            <MapPin className="h-3 w-3 shrink-0 text-crimson-700" />
                                            <span className="truncate">{dateVisible ? TYPE_VENUE : 'Alamat gedung...'}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between rounded-xl bg-[#fdf5f6] px-2.5 py-2">
                                        <div>
                                            <div className="text-[9px] font-semibold text-cocoa-900">Dengan Galeri Foto</div>
                                            <div className="text-[7.5px] text-cocoa-500">Foto sampul &amp; slideshow</div>
                                        </div>
                                        <div className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${photoEnabled ? 'bg-crimson-700' : 'bg-zinc-300'}`}>
                                            <motion.span
                                                layout
                                                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                                                className={`block h-4 w-4 rounded-full bg-white shadow ${photoEnabled ? 'ml-auto' : 'ml-0'}`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-cream-200 pt-2.5 text-[9px]">
                                    <span className="text-cocoa-500">Estimasi harga</span>
                                    <span className="font-bold tabular-nums text-crimson-700">{primarySlide.priceLabel}</span>
                                </div>
                            </div>

                            <motion.div
                                animate={!reduceMotion && photoEnabled ? { scale: [1, 0.96, 1] } : { scale: 1 }}
                                transition={{ delay: 0.4, duration: 0.3 }}
                                className="relative mt-2.5 shrink-0 rounded-xl bg-crimson-700 py-2.5 text-center text-[10px] font-semibold text-white shadow-md"
                            >
                                Lanjut ke Pembayaran
                                <AnchoredTap delay={2.1} reduceMotion={reduceMotion} />
                            </motion.div>
                        </motion.div>
                    )}

                    {safeStep === 2 && (
                        <motion.div
                            key="real-step-2"
                            initial={enter}
                            animate={{ opacity: 1, x: 0 }}
                            exit={exit}
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute inset-0 flex flex-col bg-[#fdf5f6] px-3 pt-1 pb-6"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-cocoa-900">Pembayaran QRIS</span>
                                <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 text-[8.5px] font-semibold tabular-nums text-crimson-700">
                                    14:{String(timerSec).padStart(2, '0')}
                                </span>
                            </div>

                            <div className="mt-2.5 flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-md">
                                <div className="flex items-center justify-between bg-crimson-700 px-3.5 py-2.5 text-white">
                                    <div>
                                        <div className="text-[10.5px] font-bold tracking-wide">QRIS Dinamis</div>
                                        <div className="text-[8px] text-white/80">Cerita Hari Ini • CH202612</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[7.5px] text-white/80">Total</div>
                                        <div className="text-[12px] font-bold tabular-nums">{primarySlide.priceLabel}</div>
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col items-center justify-center px-3 py-4">
                                    <div className="relative overflow-hidden rounded-2xl border border-cream-300 bg-white p-3 shadow-sm">
                                        <QrisMatrixSvg />
                                        {!paid && !reduceMotion && (
                                            <motion.div
                                                initial={{ y: 0 }}
                                                animate={{ y: [0, 140, 0] }}
                                                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                                                className="absolute inset-x-2 top-2 h-0.5 rounded-full bg-crimson-700 shadow-[0_0_8px_rgba(133,27,43,0.9)]"
                                            />
                                        )}
                                        <AnimatePresence>
                                            {paid && (
                                                <motion.div
                                                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.72 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                                                    className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-emerald-600/95 text-white"
                                                >
                                                    <svg viewBox="0 0 36 36" className="h-14 w-14" aria-hidden="true">
                                                        <motion.path
                                                            d="M8 18.5L15 25.5L28 11.5"
                                                            fill="none"
                                                            stroke="#ffffff"
                                                            strokeWidth="3.6"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            initial={{ pathLength: reduceMotion ? 1 : 0 }}
                                                            animate={{ pathLength: 1 }}
                                                            transition={{ duration: 0.42, ease: 'easeOut' }}
                                                        />
                                                    </svg>
                                                    <span className="mt-1 text-xs font-bold">Lunas!</span>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <div className={`mt-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[8.5px] font-semibold transition-colors ${
                                        paid ? 'bg-emerald-50 text-emerald-700' : 'bg-[#fdf5f6] text-crimson-700'
                                    }`}>
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        {paid ? 'Undangan langsung aktif' : 'Scan dari semua e-wallet & bank'}
                                    </div>

                                    <div className="mt-3 flex flex-wrap justify-center gap-1">
                                        {['BCA', 'Mandiri', 'GoPay', 'OVO', 'DANA'].map((m) => (
                                            <span key={m} className="rounded-md border border-cream-300 bg-cream-50 px-2 py-0.5 text-[7.5px] font-semibold text-cocoa-600">
                                                {m}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1 border-t border-cream-200 bg-cream-50 px-3.5 py-2.5 text-[8.5px]">
                                    <div className="flex justify-between text-cocoa-600">
                                        <span>Tema {primarySlide.label}</span>
                                        <span className="tabular-nums font-medium">{primarySlide.priceLabel}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-cocoa-900">
                                        <span>Status</span>
                                        <span className={paid ? 'text-emerald-700' : 'text-crimson-700'}>
                                            {paid ? 'Terverifikasi' : 'Menunggu Scan'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {safeStep === 3 && (
                        <motion.div
                            key="real-step-3"
                            initial={enter}
                            animate={{ opacity: 1, x: 0 }}
                            exit={exit}
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute inset-0 flex flex-col bg-[#efeae2]"
                        >
                            <div className="flex shrink-0 items-center gap-2 bg-[#075e54] px-2.5 py-2 text-white shadow">
                                <ChevronLeft className="h-4 w-4 shrink-0" />
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-[9px] font-bold">
                                    BS
                                </div>
                                <div className="min-w-0 flex-1 leading-tight">
                                    <div className="truncate text-[10px] font-semibold">Budi Santoso</div>
                                    <div className="text-[7.5px] text-white/80">online</div>
                                </div>
                                <Video className="h-3.5 w-3.5 opacity-90" />
                                <Phone className="h-3.5 w-3.5 opacity-90" />
                            </div>

                            <div className="flex min-h-0 flex-1 flex-col justify-end space-y-2 p-2.5 pb-6">
                                <div className="mx-auto rounded-lg bg-white/85 px-2.5 py-0.5 text-[7.5px] font-semibold text-cocoa-500 shadow-sm">
                                    HARI INI
                                </div>

                                <div className="mr-auto max-w-[80%] rounded-xl rounded-bl-sm bg-white px-2.5 py-1.5 text-[8.5px] text-cocoa-800 shadow-sm">
                                    Siap, nanti kabari kalau undangannya sudah jadi ya!
                                    <div className="mt-0.5 text-right text-[7px] text-cocoa-400">09.12</div>
                                </div>

                                <div className="ml-auto max-w-[78%] rounded-xl rounded-br-sm bg-[#d9fdd3] px-2.5 py-1.5 text-[8.5px] text-cocoa-900 shadow-sm">
                                    Oke, ini langsung aku kirim link personalnya ya!
                                    <div className="mt-0.5 flex items-center justify-end gap-0.5 text-[7px] text-cocoa-500">
                                        <span>09.13</span>
                                        <CheckCheck className="h-2.5 w-2.5 text-[#53bdeb]" />
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {sent && (
                                        <motion.div
                                            initial={reduceMotion ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.92 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                                            className="ml-auto w-[92%] overflow-hidden rounded-xl rounded-br-sm bg-[#d9fdd3] p-1.5 shadow-sm"
                                        >
                                            <div className="overflow-hidden rounded-lg bg-white">
                                                <div className="grid h-[76px] w-full grid-cols-3 gap-[2px] overflow-hidden bg-white">
                                                    {[0, 1, 2].map((i) => (
                                                        <img
                                                            key={i}
                                                            src={(slides[i % Math.max(slides.length, 1)] ?? primarySlide).image}
                                                            alt=""
                                                            className="block h-[76px] w-full min-w-0 object-cover"
                                                        />
                                                    ))}
                                                </div>
                                                <div className="bg-white px-2 py-1.5 leading-tight">
                                                    <div className="truncate text-[8.5px] font-semibold text-cocoa-900">Kepada Yth. Budi Santoso</div>
                                                    <div className="truncate text-[7.5px] text-cocoa-500">ceritahariini.my.id/rakanaya</div>
                                                </div>
                                            </div>
                                            <div className="mt-1 px-1 text-[8px] leading-snug text-cocoa-900">
                                                Dengan hormat, kami mengundang Anda hadir di hari bahagia kami.
                                            </div>
                                            <div className="mt-0.5 flex items-center justify-end gap-0.5 px-1 text-[7.5px] text-cocoa-500">
                                                <span>09.14</span>
                                                {readBlue ? (
                                                    <CheckCheck className="h-3 w-3 text-[#53bdeb]" />
                                                ) : (
                                                    <Check className="h-3 w-3 text-cocoa-500" />
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="flex items-center gap-1.5 pt-1">
                                    <div className="flex h-7 flex-1 items-center rounded-full bg-white px-2.5 text-[8.5px] text-cocoa-500 shadow-sm">
                                        {sent ? 'Terkirim • 1 klik per tamu' : 'Template pesan siap kirim...'}
                                    </div>
                                    <motion.div
                                        animate={sent && !reduceMotion ? { scale: [1, 0.82, 1] } : { scale: 1 }}
                                        transition={{ duration: 0.28 }}
                                        className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white shadow"
                                    >
                                        <Send className="h-3 w-3" />
                                        <AnchoredTap delay={0.3} reduceMotion={reduceMotion} />
                                    </motion.div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
