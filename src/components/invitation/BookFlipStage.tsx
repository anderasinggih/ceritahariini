'use client';

import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { playPageFlipSound, unlockPageFlipSound } from '@/lib/page-flip-sound';

interface BookFlipStageProps {
    pages: ReactNode[];
    pageLabels: string[];
    soundEnabled: boolean;
    onToggleSound?: () => void;
}

export function BookFlipStage({ pages, pageLabels, soundEnabled, onToggleSound }: BookFlipStageProps) {
    const total = pages.length;
    const [activeIdx, setActiveIdx] = useState(0);
    const [prevIdx, setPrevIdx] = useState<number | null>(null);
    const [direction, setDirection] = useState<'next' | 'prev'>('next');
    const [isFlipping, setIsFlipping] = useState(false);

    const touchStartXRef = useRef<number | null>(null);
    const touchStartYRef = useRef<number | null>(null);
    const timerRef = useRef<number | null>(null);

    const goTo = useCallback(
        (target: number) => {
            if (isFlipping || target < 0 || target >= total || target === activeIdx) {
                return;
            }
            const dir: 'next' | 'prev' = target > activeIdx ? 'next' : 'prev';
            unlockPageFlipSound();
            if (soundEnabled) {
                playPageFlipSound(dir);
            }
            setPrevIdx(activeIdx);
            setDirection(dir);
            setActiveIdx(target);
            setIsFlipping(true);

            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
            timerRef.current = window.setTimeout(() => {
                setPrevIdx(null);
                setIsFlipping(false);
            }, 640);
        },
        [activeIdx, isFlipping, soundEnabled, total],
    );

    const goNext = useCallback(() => goTo(activeIdx + 1), [activeIdx, goTo]);
    const goPrev = useCallback(() => goTo(activeIdx - 1), [activeIdx, goTo]);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
                return;
            }
            if (e.key === 'ArrowRight') {
                goNext();
            } else if (e.key === 'ArrowLeft') {
                goPrev();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [goNext, goPrev]);

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        const touch = e.touches[0];
        if (!touch) return;
        touchStartXRef.current = touch.clientX;
        touchStartYRef.current = touch.clientY;
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
        const touch = e.changedTouches[0];
        if (!touch || touchStartXRef.current === null || touchStartYRef.current === null) {
            return;
        }
        const dx = touch.clientX - touchStartXRef.current;
        const dy = touch.clientY - touchStartYRef.current;
        touchStartXRef.current = null;
        touchStartYRef.current = null;

        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) {
            return;
        }
        if (dx < 0) {
            goNext();
        } else {
            goPrev();
        }
    };

    if (total === 0) {
        return null;
    }

    const currentLabel = pageLabels[activeIdx] || `Halaman ${activeIdx + 1}`;

    return (
        <div
            className="book-stage relative h-[100dvh] w-full overflow-hidden bg-[var(--inv-bg)]"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div className="book-viewport relative h-full w-full">
                {prevIdx !== null && prevIdx !== activeIdx && (
                    <div
                        className={`book-leaf book-leaf-leaving ${
                            direction === 'next' ? 'book-flip-out-next' : 'book-flip-out-prev'
                        }`}
                    >
                        <div className="book-leaf-scroll h-full w-full overflow-y-auto overscroll-contain pb-24">
                            {pages[prevIdx]}
                        </div>
                        <div className="book-leaf-shade pointer-events-none absolute inset-0" />
                    </div>
                )}

                <div
                    key={activeIdx}
                    className={`book-leaf book-leaf-active ${
                        isFlipping
                            ? direction === 'next'
                                ? 'book-flip-in-next'
                                : 'book-flip-in-prev'
                            : ''
                    }`}
                >
                    <div className="book-leaf-scroll h-full w-full overflow-y-auto overscroll-contain pb-24">
                        {pages[activeIdx]}
                    </div>
                    <div className="book-spine pointer-events-none absolute inset-y-0 left-0 w-6" />
                </div>
            </div>

            <div className="book-controls pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+14px)]">
                <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-2.5 py-1.5 text-white shadow-lg backdrop-blur-xl">
                    <button
                        type="button"
                        onClick={goPrev}
                        disabled={activeIdx <= 0 || isFlipping}
                        aria-label="Halaman sebelumnya"
                        className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white/15 active:scale-95 disabled:opacity-35"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="min-w-[92px] px-2 text-center leading-tight">
                        <div className="truncate text-[10px] font-medium text-white/80">{currentLabel}</div>
                        <div className="text-[11px] font-semibold tabular-nums">
                            {activeIdx + 1} / {total}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={goNext}
                        disabled={activeIdx >= total - 1 || isFlipping}
                        aria-label="Halaman berikutnya"
                        className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white/15 active:scale-95 disabled:opacity-35"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>

                    {onToggleSound && (
                        <button
                            type="button"
                            onClick={() => {
                                unlockPageFlipSound();
                                onToggleSound();
                            }}
                            aria-label={soundEnabled ? 'Matikan suara halaman' : 'Nyalakan suara halaman'}
                            className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-full border-l border-white/20 pl-1 text-white/90 transition hover:bg-white/15 active:scale-95"
                        >
                            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 opacity-60" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
