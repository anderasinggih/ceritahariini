'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { HeroOrderMotion } from './HeroOrderMotion';
import { ThemeCoverArt } from './ThemeCoverArt';

export interface HeroSlide {
    label: string;
    title: string;
    sub: string;
    eventLabel: string;
    image: string;
    url: string;
    styleToken: string;
    layoutStyle: string;
    priceLabel: string;
}

const ORDER_STEP_DURATIONS = [2900, 3800, 3400, 3600];
const THEME_DURATION_MS = 2100;
const AUTO_THEME_COUNT = 2;

export function HeroPhoneMockup({ slides }: { slides: HeroSlide[] }) {
    const reduceMotion = useReducedMotion();
    const [mode, setMode] = useState<'theme' | 'order'>('theme');
    const [activeSlide, setActiveSlide] = useState(0);
    const [orderStep, setOrderStep] = useState(0);

    const safeSlides = slides.length > 0 ? slides : [];
    const current = safeSlides[activeSlide] ?? safeSlides[0];
    const autoCycleSlides = safeSlides.slice(0, Math.min(AUTO_THEME_COUNT, safeSlides.length));
    const currentOrderDuration = ORDER_STEP_DURATIONS[orderStep] ?? 3200;

    useEffect(() => {
        if (safeSlides.length === 0) {
            return;
        }
        if (mode === 'theme') {
            const limit = Math.max(autoCycleSlides.length - 1, 0);
            const id = window.setTimeout(() => {
                if (activeSlide < limit) {
                    setActiveSlide((prev) => prev + 1);
                } else {
                    setMode('order');
                    setOrderStep(0);
                }
            }, THEME_DURATION_MS);
            return () => window.clearTimeout(id);
        }
        const id = window.setTimeout(() => {
            if (orderStep < 3) {
                setOrderStep((prev) => prev + 1);
            } else {
                setMode('theme');
                setActiveSlide(0);
            }
        }, currentOrderDuration);
        return () => window.clearTimeout(id);
    }, [activeSlide, autoCycleSlides.length, currentOrderDuration, mode, orderStep, safeSlides.length]);

    return (
        <div className="phone-ip18-stage relative mx-auto w-full max-w-[268px] sm:max-w-[292px] lg:col-span-5">
            <div className="mb-4 flex justify-center">
                <div className="inline-flex rounded-full border border-cream-300 bg-white p-1 shadow-sm">
                    {[
                        { key: 'theme' as const, label: 'Tema' },
                        { key: 'order' as const, label: 'Cara Pesan' },
                    ].map((tab) => {
                        const active = mode === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                    setMode(tab.key);
                                    if (tab.key === 'order') {
                                        setOrderStep(0);
                                    }
                                }}
                                className={`relative cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-semibold transition-colors ${
                                    active ? 'text-white' : 'text-cocoa-600 hover:text-cocoa-900'
                                }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="hero-mode-pill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="absolute inset-0 rounded-full bg-crimson-700"
                                    />
                                )}
                                <span className="relative z-10">{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="phone-ip18-3d">
                <span className="phone-3d-slice phone-3d-slice-1" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-2" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-3" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-4" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-5" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-6" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-7" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-8" aria-hidden="true" />
                <span className="phone-3d-slice phone-3d-slice-9" aria-hidden="true" />
                <span className="phone-3d-back" aria-hidden="true" />

                <span className="phone-3d-edge-right" aria-hidden="true">
                    <span className="phone-3d-antenna-top" />
                    <span className="phone-3d-btn-power" />
                    <span className="phone-3d-btn-camera" />
                    <span className="phone-3d-antenna-bottom" />
                </span>

                <span className="phone-3d-edge-bottom" aria-hidden="true">
                    <span className="phone-3d-speaker-left" />
                    <span className="phone-3d-usbc" />
                    <span className="phone-3d-speaker-right" />
                </span>

                <span className="phone-ip18-btn-action" aria-hidden="true" />
                <span className="phone-ip18-btn-left-1" aria-hidden="true" />
                <span className="phone-ip18-btn-left-2" aria-hidden="true" />

                <div className="phone-ip18-bezel">
                    <div className="phone-ip18-screen">
                        <span className="phone-glass-sheen" />
                        <span className="phone-ip18-island" />

                        <AnimatePresence mode="wait">
                            {mode === 'theme' && current ? (
                                <motion.div
                                    key={`theme-${current.label}`}
                                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 18, scale: 0.98 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -18, scale: 0.98 }}
                                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                                    className="absolute inset-0 overflow-hidden"
                                >
                                    <ThemeCoverArt
                                        theme={{
                                            name: current.label,
                                            styleToken: current.styleToken,
                                            layoutStyle: current.layoutStyle,
                                            previewUrl: current.image,
                                            previewTitle: current.title,
                                            previewSubtitle: current.sub,
                                            previewBadge: current.eventLabel,
                                        }}
                                    />
                                    <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-8 pb-6">
                                        <div className="flex items-center justify-between gap-2 text-white">
                                            <div className="min-w-0">
                                                <div className="truncate text-xs font-semibold">{current.label}</div>
                                                <div className="text-[10px] text-white/85">{current.priceLabel}</div>
                                            </div>
                                            <a
                                                href={current.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="shrink-0 rounded-full bg-crimson-700 px-3 py-1.5 text-[10px] font-semibold text-white shadow"
                                            >
                                                Demo
                                            </a>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="order-flow"
                                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                                    className="absolute inset-0 overflow-hidden"
                                >
                                    <HeroOrderMotion
                                        step={orderStep}
                                        durationMs={currentOrderDuration}
                                        slides={safeSlides}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <span
                            className={`phone-ip18-home-bar ${mode === 'order' ? 'phone-home-bar-dark' : ''}`}
                            aria-hidden="true"
                        />
                    </div>
                </div>
            </div>

            <span className="phone-3d-shadow" />

            {mode === 'theme' ? (
                <div className="mt-7 flex flex-wrap justify-center gap-1.5">
                    {safeSlides.map((slide, idx) => {
                        const isActive = activeSlide === idx;
                        return (
                            <button
                                key={slide.label}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setActiveSlide(idx)}
                                className={`relative cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-700/50 ${
                                    isActive ? 'text-white' : 'bg-crimson-50 text-cocoa-700 hover:bg-crimson-100'
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="hero-theme-pill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="absolute inset-0 rounded-full bg-crimson-700 shadow-sm"
                                    />
                                )}
                                <span className="relative z-10">{slide.label}</span>
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="mt-7 flex justify-center gap-1.5">
                    {['1. Tema', '2. Detail', '3. QRIS', '4. Kirim'].map((label, idx) => {
                        const isActive = orderStep === idx;
                        return (
                            <button
                                key={label}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setOrderStep(idx)}
                                className={`relative cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    isActive ? 'text-white' : 'bg-crimson-50 text-cocoa-700 hover:bg-crimson-100'
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="hero-order-pill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="absolute inset-0 rounded-full bg-crimson-700 shadow-sm"
                                    />
                                )}
                                <span className="relative z-10">{label}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
