'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface LandingNavProps {
    authHref: string | null;
}

export function LandingNav({ authHref }: LandingNavProps) {
    const [navOpen, setNavOpen] = useState(false);
    const [floating, setFloating] = useState(false);
    const [panelOpen, setPanelOpen] = useState(false);

    useEffect(() => {
        let rafId: number | null = null;
        const update = () => {
            const next = window.scrollY > 64;
            setFloating(next);
            if (!next) {
                setPanelOpen(false);
            }
        };
        const onScroll = () => {
            if (rafId !== null) {
                return;
            }
            rafId = window.requestAnimationFrame(() => {
                rafId = null;
                update();
            });
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setPanelOpen(false);
                setNavOpen(false);
            }
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('keydown', onKey);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div>
            <header className="safe-pt relative z-40 bg-white shadow-[0_1px_0_rgba(133,27,43,0.08)]">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center">
                        <BrandLogo variant="crimson" size="md" />
                    </Link>

                    <nav className="hidden items-center gap-8 text-sm font-medium text-cocoa-700 md:flex">
                        <a href="#cerita" className="transition hover:text-crimson-700">Preview</a>
                        <a href="#tema" className="transition hover:text-crimson-700">Tema</a>
                        <a href="#fitur" className="transition hover:text-crimson-700">Fitur</a>
                        <a href="#harga" className="transition hover:text-crimson-700">Harga</a>
                        <a href="#faq" className="transition hover:text-crimson-700">FAQ</a>
                    </nav>

                    <div className="hidden items-center gap-3 text-sm md:flex">
                        {authHref ? (
                            <Link href={authHref} className="ui-btn ui-btn-primary ui-btn-sm">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className="px-3 py-2 font-medium text-cocoa-700 transition hover:text-crimson-700">
                                    Masuk
                                </Link>
                                <Link href="/register" className="ui-btn ui-btn-primary ui-btn-sm">
                                    Buat Gratis
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-2 md:hidden">
                        <Link href={authHref || '/register'} className="ui-btn ui-btn-primary ui-btn-sm">
                            {authHref ? 'Dashboard' : 'Buat'}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setNavOpen((prev) => !prev)}
                            aria-label="Buka menu"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-crimson-50 text-crimson-800"
                        >
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                            </svg>
                        </button>
                    </div>
                </div>

                {navOpen && (
                    <div className="bg-white px-4 py-4 shadow-lg md:hidden">
                        <div className="flex flex-col gap-1 text-sm font-medium text-cocoa-800">
                            <a href="#cerita" onClick={() => setNavOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-crimson-50 hover:text-crimson-800">Preview</a>
                            <a href="#tema" onClick={() => setNavOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-crimson-50 hover:text-crimson-800">Pilihan Tema</a>
                            <a href="#fitur" onClick={() => setNavOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-crimson-50 hover:text-crimson-800">Fitur</a>
                            <a href="#harga" onClick={() => setNavOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-crimson-50 hover:text-crimson-800">Harga</a>
                            <a href="#faq" onClick={() => setNavOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-crimson-50 hover:text-crimson-800">FAQ</a>
                            {!authHref && (
                                <Link href="/login" className="mt-2 rounded-lg bg-crimson-50 px-3 py-2.5 text-center font-medium text-crimson-800">
                                    Masuk
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </header>

            <AnimatePresence>
                {floating && (
                    <>
                        <motion.div
                            key="landing-float-desktop"
                            initial={{ opacity: 0, y: -14, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.96 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="safe-top-pill fixed left-1/2 z-50 hidden -translate-x-1/2 items-center gap-5 rounded-full bg-white/88 px-5 py-2 shadow-xl ring-1 ring-black/10 backdrop-blur-xl md:flex"
                        >
                        <Link href="/" className="flex shrink-0 items-center">
                            <BrandLogo variant="crimson" size="sm" />
                        </Link>
                        <nav className="flex items-center gap-5 text-xs font-medium text-cocoa-700">
                            <a href="#cerita" className="transition hover:text-crimson-700">Preview</a>
                            <a href="#tema" className="transition hover:text-crimson-700">Tema</a>
                            <a href="#fitur" className="transition hover:text-crimson-700">Fitur</a>
                            <a href="#harga" className="transition hover:text-crimson-700">Harga</a>
                            <a href="#faq" className="transition hover:text-crimson-700">FAQ</a>
                        </nav>
                        <div className="flex shrink-0 items-center gap-2">
                            {authHref ? (
                                <Link href={authHref} className="ui-btn ui-btn-primary ui-btn-sm">
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link href="/login" className="px-2 py-1 text-xs font-medium text-cocoa-700 transition hover:text-crimson-700">
                                        Masuk
                                    </Link>
                                    <Link href="/register" className="ui-btn ui-btn-primary ui-btn-sm">
                                        Buat Gratis
                                    </Link>
                                </>
                            )}
                        </div>
                        </motion.div>

                        <motion.div
                            key="landing-float-mobile"
                            initial={{ opacity: 0, y: -12, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            className="safe-top-pill fixed right-4 z-50 flex flex-col items-end md:hidden"
                        >
                            <button
                                type="button"
                                onClick={() => setPanelOpen((prev) => !prev)}
                                aria-expanded={panelOpen}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/88 px-4 py-2.5 text-xs font-semibold text-cocoa-900 shadow-xl ring-1 ring-black/10 backdrop-blur-xl transition-colors hover:bg-crimson-50 hover:text-crimson-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-700/40"
                            >
                            {panelOpen ? (
                                <svg className="h-4 w-4 text-crimson-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg className="h-4 w-4 text-crimson-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                                </svg>
                            )}
                            <span>{panelOpen ? 'Tutup' : 'Menu'}</span>
                        </button>

                            <AnimatePresence>
                                {panelOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="mt-2.5 w-60 overflow-hidden rounded-2xl bg-white/98 p-3 text-sm text-cocoa-900 shadow-2xl ring-1 ring-black/10 backdrop-blur-md"
                                    >
                                <div className="border-b border-cream-300 px-2 pb-2.5">
                                    <Link href="/" onClick={() => setPanelOpen(false)}>
                                        <BrandLogo variant="crimson" size="sm" />
                                    </Link>
                                </div>
                                <nav className="mt-2 flex flex-col gap-0.5 font-medium">
                                    <a href="#cerita" onClick={() => setPanelOpen(false)} className="rounded-xl px-3 py-2 transition hover:bg-crimson-50 hover:text-crimson-700">Preview</a>
                                    <a href="#tema" onClick={() => setPanelOpen(false)} className="rounded-xl px-3 py-2 transition hover:bg-crimson-50 hover:text-crimson-700">Tema</a>
                                    <a href="#fitur" onClick={() => setPanelOpen(false)} className="rounded-xl px-3 py-2 transition hover:bg-crimson-50 hover:text-crimson-700">Fitur</a>
                                    <a href="#paket" onClick={() => setPanelOpen(false)} className="rounded-xl px-3 py-2 transition hover:bg-crimson-50 hover:text-crimson-700">Harga</a>
                                    <a href="#faq" onClick={() => setPanelOpen(false)} className="rounded-xl px-3 py-2 transition hover:bg-crimson-50 hover:text-crimson-700">FAQ</a>
                                </nav>
                                <div className="mt-2.5 flex flex-col gap-2 border-t border-cream-300 pt-2.5">
                                    {authHref ? (
                                        <Link href={authHref} className="ui-btn ui-btn-primary ui-btn-sm w-full">
                                            Dashboard
                                        </Link>
                                    ) : (
                                        <>
                                            <Link href="/register" className="ui-btn ui-btn-primary ui-btn-sm w-full">
                                                Buat Gratis
                                            </Link>
                                            <Link href="/login" className="rounded-xl bg-crimson-50 py-2 text-center text-xs font-medium text-crimson-800 transition hover:bg-crimson-100">
                                                Masuk
                                            </Link>
                                        </>
                                    )}
                                </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
