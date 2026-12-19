'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { formatRupiah } from '@/lib/format';

export function PromoRibbonBar({
    promos,
}: {
    promos: Array<{ id: number; code: string; name: string; discountType: string; discountValue: number; strikePrice: number | null }>;
}) {
    const [copiedId, setCopiedId] = useState<number | null>(null);

    if (promos.length === 0) {
        return null;
    }

    const copy = async (id: number, code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedId(id);
            window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
        } catch {
            return;
        }
    };

    return (
        <section className="bg-crimson-800 text-white shadow-md">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs sm:px-6 sm:text-sm">
                {promos.slice(0, 2).map((promo) => (
                    <div key={promo.id} className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium">Promo</span>
                        <span className="font-medium">{promo.name}</span>
                        {promo.strikePrice && <span className="text-white/60 line-through">{formatRupiah(promo.strikePrice)}</span>}
                        <span className="text-crimson-100">
                            {promo.discountType === 'percent' ? `${promo.discountValue}%` : formatRupiah(promo.discountValue)}
                        </span>
                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            onClick={() => copy(promo.id, promo.code)}
                            className="cursor-pointer rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-crimson-800 shadow-sm transition-colors hover:bg-crimson-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                        >
                            {copiedId === promo.id ? 'Tersalin' : promo.code}
                        </motion.button>
                    </div>
                ))}
            </div>
        </section>
    );
}

const FAQ_ITEMS = [
    {
        q: 'Apakah bisa coba dulu sebelum bayar?',
        a: 'Bisa. Daftar gratis, isi teks dan foto langsung di editor, lalu cek hasilnya di HP. Pembayaran baru dilakukan saat undangan sudah siap dibagikan.',
    },
    {
        q: 'Apakah musik bisa pakai lagu dari YouTube?',
        a: 'Bisa. Tempel tautan YouTube, lalu atur detik mulai. Yang diputar hanya audio, jadi halaman tetap rapi.',
    },
    {
        q: 'Bagaimana cara pembayarannya?',
        a: 'Pakai QRIS dengan nominal yang sudah disesuaikan otomatis. Setelah bayar, unggah bukti agar admin bisa mengaktifkan undanganmu.',
    },
    {
        q: 'Apakah nama tamu bisa dibuat berbeda-beda?',
        a: 'Bisa. Setiap tamu punya tautan sendiri. Kamu tinggal salin pesan atau kirim lewat WhatsApp dari daftar tamu.',
    },
    {
        q: 'Apakah bisa pantau siapa yang hadir?',
        a: 'Bisa. RSVP, ucapan, dan status check-in tercatat. Rekapnya bisa diunduh sebagai CSV atau disimpan sebagai PDF.',
    },
    {
        q: 'Kalau masa aktif habis, apa yang terjadi?',
        a: 'Tautan undangan tidak akan tampil sebagai halaman kosong. Tamu akan melihat pesan bahwa masa aktif undangan sudah berakhir.',
    },
];

export function FaqAccordion() {
    const [openIdx, setOpenIdx] = useState<number>(0);

    return (
        <section id="faq" className="apple-band bg-cream-200">
            <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
                <h2 className="lp-reveal text-2xl font-semibold tracking-tight text-cocoa-900 sm:text-3xl" data-lp-reveal="1">
                    Pertanyaan umum
                </h2>

                <div className="ui-elevated lp-reveal lp-d1 mt-8 divide-y divide-cream-300 rounded-2xl bg-white" data-lp-reveal="1">
                    {FAQ_ITEMS.map((item, idx) => {
                        const isOpen = openIdx === idx;
                        return (
                            <div key={item.q} className="p-5 sm:p-6">
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                                    className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg text-left text-sm font-semibold text-cocoa-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-700/40"
                                >
                                    <span>{item.q}</span>
                                    <motion.span
                                        animate={{ rotate: isOpen ? 45 : 0 }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-base leading-none text-crimson-700"
                                    >
                                        +
                                    </motion.span>
                                </button>
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -4 }}
                                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                            className="mt-2.5 text-sm leading-relaxed text-cocoa-600"
                                        >
                                            {item.a}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export function LandingMusicButton({
    audioUrl,
    youtubeId,
    startSeconds,
}: {
    audioUrl: string | null;
    youtubeId: string | null;
    startSeconds: number;
}) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [playing, setPlaying] = useState(false);

    if (!audioUrl && !youtubeId) {
        return null;
    }

    const toggle = () => {
        if (youtubeId) {
            setPlaying((prev) => !prev);
            return;
        }
        const el = audioRef.current;
        if (!el) {
            return;
        }
        if (playing) {
            el.pause();
            setPlaying(false);
        } else {
            el.play().then(() => setPlaying(true)).catch(() => {});
        }
    };

    return (
        <div className="safe-bottom-fab fixed right-4 z-40">
            {youtubeId && playing && (
                <div className="sr-only-player" aria-hidden="true">
                    <iframe
                        src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&loop=1&playlist=${youtubeId}&start=${startSeconds}`}
                        title="Musik latar"
                        allow="autoplay"
                    />
                </div>
            )}
            {audioUrl && !youtubeId && (
                <audio ref={audioRef} loop preload="none">
                    <source src={audioUrl} />
                </audio>
            )}
            <button
                type="button"
                onClick={toggle}
                className="inline-flex items-center gap-2 rounded-full bg-crimson-700 px-4 py-2.5 text-xs font-medium text-white shadow-xl transition hover:bg-crimson-800"
            >
                {playing ? (
                    <svg className="anim-vinyl-spin h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9" />
                        <circle cx="12" cy="12" r="2.5" />
                    </svg>
                ) : (
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                    </svg>
                )}
                <span>{playing ? 'Jeda' : 'Putar Musik'}</span>
            </button>
        </div>
    );
}
