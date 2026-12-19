'use client';

import Link from 'next/link';

interface AppleStoryStageProps {
    demoUrl: string;
    createUrl: string;
}

export function AppleStoryStage({ demoUrl, createUrl }: AppleStoryStageProps) {
    return (
        <section id="cerita" className="relative min-h-[560px] overflow-hidden bg-cocoa-950 text-white">
            <img
                src="/images/demo/landing-hd-1.jpg"
                alt="Pasangan berjalan di taman"
                className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="apple-story-scrim absolute inset-0" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/45 to-transparent" />

            <div className="relative mx-auto flex min-h-[560px] w-full max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 sm:py-24">
                <div className="max-w-xl space-y-4">
                    <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-white">
                        Untuk Tamu Terdekat
                    </span>
                    <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl sm:leading-[1.14]">
                        Satu tautan yang hangat untuk keluarga dan sahabat.
                    </h2>
                    <p className="text-sm leading-relaxed text-white/90 sm:text-base">
                        Begitu dibuka dari WhatsApp, tamu melihat nama mereka tertulis khusus, jadwal acara, hingga cerita singkat perjalanan kalian.
                    </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                    <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-md">
                        Coba Demo
                    </a>
                    <Link
                        href={createUrl}
                        className="inline-flex items-center rounded-lg bg-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/25"
                    >
                        Buat Gratis
                    </Link>
                </div>
            </div>
        </section>
    );
}
