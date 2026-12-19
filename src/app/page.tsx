import type { Metadata } from 'next';
import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import { Check, HeartHandshake, MapPin, MessageCircle, Music2, PencilLine, QrCode } from 'lucide-react';
import { db } from '@/db';
import { eventTypes, musicTracks, promos, testimonials, themes } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { formatRupiah, mediaUrl, parseYouTubeId } from '@/lib/format';
import { resolveThemeDisplayPrice } from '@/lib/promo-pricing';
import { loadPromosWithThemes } from '@/lib/promo-queries';
import { OG_IMAGE_HEIGHT, OG_IMAGE_VERSION, OG_IMAGE_WIDTH } from '@/lib/og-image';
import { buildFooterFromMap, getAllSettingsMap, pickOptionalSetting, pickRequiredSetting } from '@/lib/settings';
import { Ribbon } from '@/components/ui/Ribbon';
import { SiteFooter } from '@/components/ui/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { SEO_APP_URL } from '@/lib/seo-content';
import { AppleStoryStage } from '@/components/landing/AppleStoryStage';
import { HeroPhoneMockup } from '@/components/landing/HeroPhoneMockup';
import { FaqAccordion, LandingMusicButton, PromoRibbonBar } from '@/components/landing/LandingExtras';
import { ThemeCatalogGrid, type ThemeCardItem } from '@/components/landing/ThemeCatalogGrid';
import { LandingNav } from '@/components/landing/LandingNav';
import { LandingRevealObserver } from '@/components/landing/LandingRevealObserver';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const map = await getAllSettingsMap();
    const siteName = pickRequiredSetting(map, 'site_name');
    const siteTagline = pickRequiredSetting(map, 'site_tagline');
    const appUrl = (process.env.APP_URL || SEO_APP_URL).replace(/\/$/, '');

    return {
        title: `${siteTagline} | ${siteName}`,
        description: pickRequiredSetting(map, 'hero_subheadline'),
        alternates: {
            canonical: `${appUrl}/`,
        },
        openGraph: {
            title: `${siteName} | ${siteTagline}`,
            description: pickRequiredSetting(map, 'hero_subheadline'),
            url: appUrl,
            siteName,
            type: 'website',
            images: [{ url: `${appUrl}/api/og?v=${OG_IMAGE_VERSION}`, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: siteName }],
        },
        twitter: {
            card: 'summary_large_image',
            title: `${siteName} | ${siteTagline}`,
            description: pickRequiredSetting(map, 'hero_subheadline'),
            images: [`${appUrl}/api/og?v=${OG_IMAGE_VERSION}`],
        },
    };
}

export default async function LandingPage() {
    const [settingsMap, user, etRows, themeRows, promoRows, reviewRows] = await Promise.all([
        getAllSettingsMap(),
        getCurrentUser(),
        db.select().from(eventTypes).where(eq(eventTypes.isActive, true)).orderBy(asc(eventTypes.sortOrder)),
        db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.sortOrder)),
        db.select().from(promos).where(eq(promos.isActive, true)).orderBy(desc(promos.discountValue)),
        db.select().from(testimonials).where(eq(testimonials.isPublished, true)).orderBy(asc(testimonials.sortOrder), desc(testimonials.id)),
    ]);

    const now = Date.now();
    const activePromos = promoRows.filter((p) => {
        if (p.startsAt && p.startsAt.getTime() > now) return false;
        if (p.endsAt && p.endsAt.getTime() < now) return false;
        if (p.usageLimit !== null && p.usedCount >= p.usageLimit) return false;
        return true;
    });

    const siteName = pickRequiredSetting(settingsMap, 'site_name');
    const heroHeadline = pickRequiredSetting(settingsMap, 'hero_headline');
    const heroSubheadline = pickRequiredSetting(settingsMap, 'hero_subheadline');
    const ctaPrimary = pickRequiredSetting(settingsMap, 'cta_primary_label');
    const ctaSecondary = pickRequiredSetting(settingsMap, 'cta_secondary_label');
    const footer = buildFooterFromMap(settingsMap);

    let landingAudioUrl: string | null = null;
    let landingYoutubeId: string | null = null;
    let landingYoutubeStart = parseInt(pickOptionalSetting(settingsMap, 'landing_youtube_start_seconds') || '0', 10) || 0;

    if (pickOptionalSetting(settingsMap, 'landing_music_enabled') === '1') {
        const ytRaw = pickOptionalSetting(settingsMap, 'landing_youtube_url');
        if (ytRaw) {
            try {
                landingYoutubeId = parseYouTubeId(ytRaw);
            } catch {
                landingYoutubeId = null;
            }
        }
        if (!landingYoutubeId) {
            const trackId = parseInt(pickOptionalSetting(settingsMap, 'landing_music_track_id') || '0', 10);
            if (trackId > 0) {
                const tracks = await db.select().from(musicTracks).where(eq(musicTracks.id, trackId)).limit(1);
                if (tracks[0]?.isActive) {
                    if (tracks[0].youtubeUrl) {
                        try {
                            landingYoutubeId = parseYouTubeId(tracks[0].youtubeUrl);
                            landingYoutubeStart = tracks[0].startSeconds || landingYoutubeStart;
                        } catch {
                            landingYoutubeId = null;
                        }
                    } else if (tracks[0].filePath) {
                        landingAudioUrl = mediaUrl(tracks[0].filePath);
                    }
                }
            }
        }
    }

    const etMap = new Map(etRows.map((et) => [et.id, et]));
    const featuredTheme = themeRows.find((t) => t.code === 'crimson-ribbon') ?? themeRows[0];
    const koranTheme = themeRows.find((t) => t.code === 'koran-pernikahan');
    const photoboothTheme = themeRows.find((t) => t.code === 'photobooth-strip');
    const velocityTheme = themeRows.find((t) => t.code === 'velocity-3d');
    const boardingTheme = themeRows.find((t) => t.code === 'boarding-pass');
    const nikahflixTheme = themeRows.find((t) => t.code === 'nikahflix');
    const spotifyTheme = themeRows.find((t) => t.code === 'playlist-cinta');

    const allPromosWithThemes = await loadPromosWithThemes();

    const themeCards: ThemeCardItem[] = themeRows.map((t) => {
        const et = t.eventTypeId ? etMap.get(t.eventTypeId) : null;
        const preview = cardPreviewForEventCode(et?.code);
        const pricing = resolveThemeDisplayPrice(t, allPromosWithThemes);
        return {
            id: t.id,
            name: t.name,
            slug: t.slug,
            eventTypeId: t.eventTypeId,
            eventTypeName: et?.name ?? 'Semua Acara',
            styleToken: t.styleToken,
            layoutStyle: t.layoutStyle,
            basePrice: pricing.effectivePrice,
            strikePrice: pricing.strikePrice,
            photoPrice: t.photoPrice,
            videoPrice: t.videoPrice,
            previewUrl: mediaUrl(t.previewImagePath),
            previewTitle: preview.title,
            previewSubtitle: preview.subtitle,
            previewBadge: preview.badge,
        };
    });

    const heroCandidates = [
        featuredTheme,
        koranTheme,
        nikahflixTheme,
        spotifyTheme,
        photoboothTheme ?? velocityTheme,
    ].filter((t): t is NonNullable<typeof t> => Boolean(t));

    const heroSlides = heroCandidates.map((t) => {
        const et = t.eventTypeId ? etMap.get(t.eventTypeId) : null;
        const preview = cardPreviewForEventCode(et?.code);
        const pricing = resolveThemeDisplayPrice(t, allPromosWithThemes);
        return {
            label: t.name,
            title: preview.title,
            sub: preview.subtitle,
            eventLabel: preview.badge,
            image: mediaUrl(t.previewImagePath) || '/images/demo/couple-editorial-1.jpg',
            url: `/demo/${t.slug}`,
            styleToken: t.styleToken,
            layoutStyle: t.layoutStyle,
            priceLabel: formatRupiah(pricing.effectivePrice),
        };
    });

    const authHref = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : null;
    const createUrl = user ? '/invitations/create' : '/register';
    const chatHref = user ? (user.role === 'admin' ? '/admin/chat' : '/chat') : '/login';

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: siteName,
            url: `${SEO_APP_URL}/`,
            logo: `${SEO_APP_URL}/icons/icon-512.png`,
        },
        {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: siteName,
            url: `${SEO_APP_URL}/`,
        },
        {
            '@context': 'https://schema.org',
            '@type': 'SiteNavigationElement',
            name: ['Layanan', 'Katalog Tema', 'Jenis Acara', 'Fitur Lengkap', 'Panduan', 'Harga', 'FAQ'],
            url: [
                `${SEO_APP_URL}/layanan`,
                `${SEO_APP_URL}/tema`,
                `${SEO_APP_URL}/acara`,
                `${SEO_APP_URL}/fitur`,
                `${SEO_APP_URL}/panduan`,
                `${SEO_APP_URL}/harga`,
                `${SEO_APP_URL}/faq`,
            ],
        },
    ];

    return (
        <div className="ui-shell-public full-lvh">
            <JsonLd data={structuredData} />
            <LandingRevealObserver />
            <LandingNav authHref={authHref} />

            <main>
                <section className="apple-band relative overflow-hidden bg-white">
                    <div className="landing-hero-backdrop pointer-events-none absolute inset-0" />

                    <div className="relative mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-16">
                        <div className="lg:col-span-7">
                            <div className="landing-reveal">
                                <Ribbon variant="bow_top" brand className="-ml-2 mb-3" />
                            </div>

                            <h1 className="landing-reveal landing-reveal-d1 text-3xl font-semibold leading-tight tracking-tight text-cocoa-900 sm:text-5xl sm:leading-[1.14]">
                                {heroHeadline}
                            </h1>
                            <p className="landing-reveal landing-reveal-d2 mt-4 max-w-xl text-sm leading-relaxed text-cocoa-600 sm:text-base">
                                {heroSubheadline}
                            </p>

                            <div className="landing-reveal landing-reveal-d3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                                <Link href={createUrl} className="ui-btn ui-btn-primary ui-btn-md w-full sm:w-auto">
                                    {ctaPrimary}
                                </Link>
                                <a href="#tema" className="ui-btn ui-btn-secondary ui-btn-md w-full sm:w-auto">
                                    {ctaSecondary}
                                </a>
                            </div>

                            <div className="landing-reveal landing-reveal-d4 mt-7 grid grid-cols-3 gap-4 pt-2 text-xs text-cocoa-600 sm:mt-10 sm:max-w-lg">
                                <div>
                                    <div className="font-semibold text-crimson-700">Nama Tiap Tamu</div>
                                    <div className="mt-0.5">Sapa keluarga dan teman dengan nama mereka sendiri</div>
                                </div>
                                <div>
                                    <div className="font-semibold text-crimson-700">Arah Lokasi</div>
                                    <div className="mt-0.5">Ketuk peta untuk langsung buka rute ke gedung</div>
                                </div>
                                <div>
                                    <div className="font-semibold text-crimson-700">Coba Gratis</div>
                                    <div className="mt-0.5">Susun sampai pas, bayar QRIS saat siap dikirim</div>
                                </div>
                            </div>
                        </div>

                        <HeroPhoneMockup slides={heroSlides} />
                    </div>
                </section>

                <AppleStoryStage
                    demoUrl={featuredTheme ? `/demo/${featuredTheme.slug}` : '#tema'}
                    createUrl={createUrl}
                />

                <PromoRibbonBar
                    promos={activePromos.map((p) => ({
                        id: p.id,
                        code: p.code,
                        name: p.name,
                        discountType: p.discountType,
                        discountValue: p.discountValue,
                        strikePrice: p.strikePrice,
                    }))}
                />

                <section id="konsep" className="apple-band bg-cream-200">
                    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
                        <div className="lp-reveal max-w-2xl" data-lp-reveal="1">
                            <h2 className="text-2xl font-semibold tracking-tight text-cocoa-900 sm:text-3xl">
                                Pilih gaya yang pas untuk acaramu
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-cocoa-600">
                                Setiap tema punya suasana pembuka, susunan foto, dan tampilan jadwal yang berbeda.
                            </p>
                        </div>

                        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="ui-card lp-reveal lp-d1 flex flex-col justify-between p-6" data-lp-reveal="1">
                                <div>
                                    <div className="text-xs font-semibold text-crimson-700">Amplop Pita</div>
                                    <h3 className="mt-1.5 text-base font-semibold text-cocoa-900">Pita Merah</h3>
                                    <p className="mt-2 text-xs leading-relaxed text-cocoa-600">
                                        Segel lilin terbuka saat digulir, kartu undangan meluncur keluar, dilanjutkan galeri foto dan jadwal.
                                    </p>
                                </div>
                                {featuredTheme && (
                                    <a href={`/demo/${featuredTheme.slug}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-semibold text-crimson-700 underline underline-offset-4">
                                        Lihat Demo
                                    </a>
                                )}
                            </div>

                            <div className="ui-card lp-reveal lp-d2 flex flex-col justify-between p-6" data-lp-reveal="1">
                                <div>
                                    <div className="text-xs font-semibold text-crimson-700">Surat Kabar</div>
                                    <h3 className="mt-1.5 text-base font-semibold text-cocoa-900">Edisi Khusus</h3>
                                    <p className="mt-2 text-xs leading-relaxed text-cocoa-600">
                                        Tajuk koran klasik, kisah cinta dua kolom berita, dan kotak jadwal bergaya pengumuman cetak.
                                    </p>
                                </div>
                                {koranTheme && (
                                    <a href={`/demo/${koranTheme.slug}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-semibold text-crimson-700 underline underline-offset-4">
                                        Lihat Demo
                                    </a>
                                )}
                            </div>

                            <div className="ui-card lp-reveal lp-d3 flex flex-col justify-between p-6" data-lp-reveal="1">
                                <div>
                                    <div className="text-xs font-semibold text-crimson-700">Tiket Pesawat</div>
                                    <h3 className="mt-1.5 text-base font-semibold text-cocoa-900">Tiket Bahagia</h3>
                                    <p className="mt-2 text-xs leading-relaxed text-cocoa-600">
                                        Pesawat melintas ke kanan di jalur rute, sobek tiket dengan geseran jari, dilengkapi foto polaroid.
                                    </p>
                                </div>
                                {boardingTheme && (
                                    <a href={`/demo/${boardingTheme.slug}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-semibold text-crimson-700 underline underline-offset-4">
                                        Lihat Demo
                                    </a>
                                )}
                            </div>

                            <div className="ui-card lp-reveal lp-d4 flex flex-col justify-between p-6" data-lp-reveal="1">
                                <div>
                                    <div className="text-xs font-semibold text-crimson-700">Sinema &amp; Musik</div>
                                    <h3 className="mt-1.5 text-base font-semibold text-cocoa-900">Nikahflix &amp; Playlist</h3>
                                    <p className="mt-2 text-xs leading-relaxed text-cocoa-600">
                                        Poster film berisi rangkaian acara atau tampilan album lagu lengkap dengan daftar momen.
                                    </p>
                                </div>
                                <div className="mt-4 flex gap-4 text-xs font-semibold text-crimson-700">
                                    {nikahflixTheme && (
                                        <a href={`/demo/${nikahflixTheme.slug}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                                            Nikahflix
                                        </a>
                                    )}
                                    {spotifyTheme && (
                                        <a href={`/demo/${spotifyTheme.slug}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                                            Playlist
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <ThemeCatalogGrid
                    themes={themeCards}
                    eventTypes={etRows.map((et) => ({ id: et.id, name: et.name }))}
                    createUrl={createUrl}
                />

                <section id="fitur" className="apple-band bg-cream-200">
                    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
                        <div className="lp-reveal max-w-2xl" data-lp-reveal="1">
                            <h2 className="text-2xl font-semibold tracking-tight text-cocoa-900 sm:text-3xl">
                                Semua kebutuhan acaramu di satu tempat
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-cocoa-600">
                                Dari daftar tamu, arah lokasi, sampai ucapan doa yang bisa dibaca kembali kapan saja.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {[
                                { icon: PencilLine, title: 'Ubah Langsung di Layar', body: 'Ganti nama mempelai, jam akad, atau sambutan cukup dengan mengetuk tulisannya langsung di layar.' },
                                { icon: MapPin, title: 'Peta Lokasi & Kalender', body: 'Tamu langsung tahu rute menuju lokasi lewat Google Maps dan bisa menyimpan tanggal acara di kalender HP.' },
                                { icon: Music2, title: 'Lagu Pilihan dari YouTube', body: 'Tempel tautan lagu favorit kalian dari YouTube dan atur detik mulainya. Hanya lagunya yang mengalun pelan.' },
                                { icon: QrCode, title: 'QR Check-in Tamu di Lokasi', body: 'Setiap tamu punya tiket QR berlogo pita. Panitia tinggal pindai lewat kamera HP saat tamu tiba.' },
                                { icon: HeartHandshake, title: 'Ucapan, Doa & Kehadiran', body: 'Tamu dapat mengirim doa, memberi reaksi, dan mengonfirmasi jumlah yang hadir. Rekapnya siap diunduh.' },
                                { icon: MessageCircle, title: 'Preview Link WhatsApp', body: 'Saat tautan dikirim ke WhatsApp, foto sampul dan nama penerima langsung tampil rapi di pratinjau pesan.' },
                            ].map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.title} data-lp-reveal="1" className={`ui-hover-lift lp-reveal lp-d${(idx % 3) + 1} rounded-2xl border border-cream-300/80 bg-white p-6`}>
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <h3 className="mt-4 text-base font-semibold tracking-tight text-cocoa-900">{item.title}</h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-cocoa-600">{item.body}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {reviewRows.length > 0 && (
                    <section id="ulasan" className="apple-band bg-white">
                        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
                            <div className="lp-reveal max-w-2xl" data-lp-reveal="1">
                                <h2 className="text-2xl font-semibold tracking-tight text-cocoa-900 sm:text-3xl">Cerita dari mereka yang sudah memakai</h2>
                                <p className="mt-2 text-sm leading-relaxed text-cocoa-600">Pengalaman nyata dari pemilik acara yang membagikan undangan ke keluarga dan tamu mereka.</p>
                            </div>

                            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {reviewRows.slice(0, 6).map((review, idx) => (
                                    <div key={review.id} data-lp-reveal="1" className={`ui-card ui-hover-lift lp-reveal lp-d${(idx % 3) + 1} flex h-full flex-col p-6`}>
                                        <div className="flex items-center gap-1 text-amber-500" aria-label={`Rating ${review.rating} dari 5`}>
                                            {Array.from({ length: 5 }).map((_, starIdx) => (
                                                <span key={starIdx} className={starIdx < review.rating ? '' : 'text-cream-400'}>★</span>
                                            ))}
                                        </div>
                                        <p className="mt-4 flex-1 text-sm leading-relaxed text-cocoa-700">“{review.message}”</p>
                                        <div className="mt-5 border-t border-cream-300 pt-4">
                                            <div className="text-sm font-semibold text-cocoa-900">{review.authorName}</div>
                                            {review.authorRole && <div className="mt-0.5 text-xs text-cocoa-500">{review.authorRole}</div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                <section id="harga" className="apple-band bg-white">
                    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
                        <div className="lp-reveal max-w-2xl" data-lp-reveal="1">
                            <h2 className="text-2xl font-semibold tracking-tight text-cocoa-900 sm:text-3xl">Sesuaikan isi undanganmu</h2>
                            <p className="mt-2 text-sm leading-relaxed text-cocoa-600">Pilih tema dari katalog di atas, lalu tentukan apakah mau pakai foto dan tambah video saat checkout.</p>
                        </div>

                        <div className="mt-10 grid gap-5 md:grid-cols-3">
                            {[
                                {
                                    title: 'Tanpa Foto',
                                    badge: 'Harga Tema',
                                    desc: 'Ringkas dan fokus ke teks sambutan, jadwal acara, peta Google Maps, tanda kasih, RSVP, dan ucapan doa.',
                                    points: ['Sesuai harga dasar tema', 'RSVP & ucapan doa dengan reaksi', 'Musik YouTube & link per tamu', 'QR check-in tamu di lokasi'],
                                    featured: false,
                                },
                                {
                                    title: 'Dengan Foto',
                                    badge: 'Favorit',
                                    desc: 'Menampilkan foto pasangan, latar foto halus di balik kartu transparan, serta galeri slideshow.',
                                    points: ['Harga tema + add-on foto', 'Galeri slideshow otomatis', 'Preview WhatsApp dengan foto sampul', 'Semua fitur RSVP, peta & QR'],
                                    featured: true,
                                },
                                {
                                    title: 'Add-on Video',
                                    badge: 'Opsional',
                                    desc: 'Tambahkan video singkat yang berputar otomatis pada halaman pembuka untuk kesan lebih hidup.',
                                    points: ['Tambahan opsional saat checkout', 'Mendukung MP4 looping di sampul', 'Bisa digabung dengan foto atau tanpa foto', 'Aktif otomatis setelah verifikasi QRIS'],
                                    featured: false,
                                },
                            ].map((opt, idx) => (
                                <div
                                    key={opt.title}
                                    data-lp-reveal="1"
                                    className={`lp-reveal lp-d${idx + 1} flex flex-col rounded-2xl bg-white p-6 ${
                                        opt.featured
                                            ? 'border-2 border-crimson-700 shadow-lg shadow-crimson-700/10'
                                            : 'border border-cream-300/80 shadow-sm'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-lg font-semibold tracking-tight text-cocoa-900">{opt.title}</h3>
                                        <span className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                                            opt.featured ? 'bg-crimson-700 text-white' : 'bg-crimson-50 text-crimson-700'
                                        }`}>
                                            {opt.badge}
                                        </span>
                                    </div>
                                    <p className="mt-3 text-sm leading-relaxed text-cocoa-600">{opt.desc}</p>
                                    <ul className="mt-5 flex-1 space-y-2.5 border-t border-cream-200 pt-5 text-xs text-cocoa-700">
                                        {opt.points.map((pt) => (
                                            <li key={pt} className="flex items-start gap-2">
                                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-700" />
                                                <span>{pt}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href={createUrl}
                                        className={`mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition ${
                                            opt.featured
                                                ? 'bg-crimson-700 text-white shadow-sm hover:bg-crimson-800'
                                                : 'border border-cream-300 bg-white text-cocoa-900 hover:bg-crimson-50 hover:text-crimson-800'
                                        }`}
                                    >
                                        {user ? 'Buat Undangan' : 'Mulai Gratis'}
                                    </Link>
                                </div>
                            ))}
                        </div>
                        <p className="mt-5 text-xs text-cocoa-500">Semua fitur utama aktif tanpa pembatasan tingkatan. Nominal add-on foto &amp; video mengikuti masing-masing tema di katalog.</p>
                    </div>
                </section>

                <FaqAccordion />

                <section className="border-t border-cream-200 bg-crimson-50/40">
                    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                            {[
                                { href: '/layanan', title: 'Layanan', desc: 'Solusi siap pakai' },
                                { href: '/tema', title: 'Katalog Tema', desc: `${themeRows.length} desain aktif` },
                                { href: '/acara', title: 'Jenis Acara', desc: 'Pernikahan hingga umum' },
                                { href: '/fitur', title: 'Fitur Lengkap', desc: 'Story, QR, Kalender' },
                                { href: '/panduan', title: 'Panduan', desc: 'Tips & contoh kalimat' },
                                { href: '/harga', title: 'Daftar Harga', desc: 'Transparan per tema' },
                                { href: '/faq', title: 'Tanya Jawab', desc: 'Info penggunaan' },
                            ].map((hub) => (
                                <Link
                                    key={hub.href}
                                    href={hub.href}
                                    className="rounded-2xl border border-cream-300/80 bg-white p-3.5 transition hover:border-crimson-300 hover:shadow-sm"
                                >
                                    <div className="text-xs font-semibold text-cocoa-900">{hub.title}</div>
                                    <div className="mt-0.5 text-[11px] text-cocoa-500">{hub.desc}</div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <LandingMusicButton
                audioUrl={landingAudioUrl}
                youtubeId={landingYoutubeId}
                startSeconds={landingYoutubeStart}
            />

            <SiteFooter footer={footer} chatHref={chatHref} />
        </div>
    );
}
