interface ThemeDecorProps {
    layoutStyle: string;
    overlayVariant: string;
    openingVariant: string;
    styleToken?: string;
    opened: boolean;
    envStage: number;
    isSpecialCover: boolean;
}

export function ThemeDecor({
    layoutStyle,
    overlayVariant,
    openingVariant,
    styleToken = '',
    opened,
    envStage,
    isSpecialCover,
}: ThemeDecorProps) {
    const showWhiteGold =
        overlayVariant === 'floral_white_gold' ||
        (overlayVariant !== 'none' &&
            (styleToken === 'theme-ivory-silk' ||
                styleToken === 'theme-editorial-ivory'));

    const showDustyRose =
        overlayVariant === 'floral_dusty_rose' ||
        (overlayVariant !== 'none' &&
            (styleToken === 'theme-dusty-rose' || layoutStyle === 'rose_garden'));

    const showBotanicalSage =
        overlayVariant === 'floral_botanical_sage' ||
        (overlayVariant !== 'none' &&
            (styleToken === 'theme-botanical-sage' || layoutStyle === 'forest'));

    const showIslamicLantern =
        overlayVariant === 'ornament_islamic_lantern' ||
        (overlayVariant !== 'none' && layoutStyle === 'tasyakuran');

    const showWaxLace =
        overlayVariant === 'ornament_wax_lace' ||
        (overlayVariant !== 'none' && styleToken === 'theme-editorial-ivory');

    const showOceanWaves =
        overlayVariant === 'ornament_ocean_waves' ||
        (overlayVariant !== 'none' && layoutStyle === 'ocean');

    const showTerracotta =
        overlayVariant === 'floral_terracotta' ||
        (overlayVariant !== 'none' &&
            (styleToken === 'theme-terracotta-dusk' || layoutStyle === 'retro'));

    const showGunungan = overlayVariant === 'ornament_gunungan';

    const showBurgundyFloral =
        overlayVariant === 'floral_burgundy' ||
        (overlayVariant !== 'none' && styleToken === 'theme-crimson-ribbon');

    const showChandelier =
        overlayVariant === 'chandelier_royal' ||
        (overlayVariant !== 'none' &&
            (styleToken === 'theme-redblack' ||
                styleToken === 'theme-emerald-silk' ||
                styleToken === 'theme-nikahflix' ||
                styleToken === 'theme-monochrome-ink'));

    const showPorcelain =
        overlayVariant === 'floral_porcelain' ||
        (overlayVariant !== 'none' && styleToken === 'theme-porcelain-navy');

    const showMonoRoses =
        overlayVariant === 'floral_mono_roses' ||
        (overlayVariant !== 'none' &&
            (layoutStyle === 'mono' || styleToken === 'theme-bw'));

    return (
        <>
            {opened && showChandelier && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/chandelier-gold.webp"
                        alt=""
                        className="couture-chandelier"
                    />
                </div>
            )}

            {opened && showIslamicLantern && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/ornament-islamic-lantern.webp"
                        alt=""
                        className="couture-lantern-top"
                    />
                </div>
            )}

            {opened && showWaxLace && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/ornament-wax-lace.webp"
                        alt=""
                        className="couture-corner-br"
                    />
                </div>
            )}

            {opened && showOceanWaves && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/ornament-ocean-waves.webp"
                        alt=""
                        className="couture-garland-bottom"
                    />
                </div>
            )}

            {opened && showGunungan && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/ornament-gunungan.webp"
                        alt=""
                        className="couture-gunungan"
                    />
                </div>
            )}

            {opened && showBurgundyFloral && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-burgundy.webp"
                        alt=""
                        className="couture-garland-bottom"
                    />
                </div>
            )}

            {opened && showWhiteGold && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-white-gold.webp"
                        alt=""
                        className="couture-corner-br"
                    />
                    <img
                        src="/images/overlays/floral-white-gold.webp"
                        alt=""
                        className="couture-corner-tl"
                    />
                </div>
            )}

            {opened && showDustyRose && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-dusty-rose.webp"
                        alt=""
                        className="couture-corner-br"
                    />
                    <img
                        src="/images/overlays/floral-dusty-rose.webp"
                        alt=""
                        className="couture-corner-tl"
                    />
                </div>
            )}

            {opened && showBotanicalSage && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-botanical-sage.webp"
                        alt=""
                        className="couture-porcelain-bl"
                    />
                    <img
                        src="/images/overlays/floral-botanical-sage.webp"
                        alt=""
                        className="couture-porcelain-tr"
                    />
                </div>
            )}

            {opened && showTerracotta && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-terracotta.webp"
                        alt=""
                        className="couture-corner-br"
                    />
                    <img
                        src="/images/overlays/floral-terracotta.webp"
                        alt=""
                        className="couture-corner-tl"
                    />
                </div>
            )}

            {opened && showPorcelain && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-porcelain-blue.webp"
                        alt=""
                        className="couture-porcelain-bl"
                    />
                    <img
                        src="/images/overlays/floral-porcelain-blue.webp"
                        alt=""
                        className="couture-porcelain-tr"
                    />
                </div>
            )}

            {opened && showMonoRoses && (
                <div className="decor-layer" aria-hidden="true">
                    <img
                        src="/images/overlays/floral-mono-roses.webp"
                        alt=""
                        className="couture-mono-top"
                    />
                    <img
                        src="/images/overlays/floral-mono-roses.webp"
                        alt=""
                        className="couture-mono-bottom"
                    />
                </div>
            )}

            {opened && layoutStyle !== 'newspaper' && (
                <div className="inv-light-leak" aria-hidden="true" />
            )}

            {opened && (overlayVariant === 'satin_ribbon' || layoutStyle === 'editorial' || layoutStyle === 'tasyakuran') && (
                <div className="decor-layer" aria-hidden="true">
                    <svg className="inv-corner-tl ribbon-stroke" viewBox="0 0 80 80" fill="none">
                        <path d="M6 6 C28 6, 44 18, 46 42 C32 38, 18 26, 6 6 Z" className="ribbon-fill" opacity="0.22" />
                        <path d="M4 18 C22 18, 36 32, 36 58" strokeWidth="1.6" strokeLinecap="round" />
                        <path d="M18 4 C20 22, 34 36, 60 36" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                    <svg className="inv-corner-br ribbon-stroke" viewBox="0 0 80 80" fill="none">
                        <path d="M6 6 C28 6, 44 18, 46 42 C32 38, 18 26, 6 6 Z" className="ribbon-fill" opacity="0.22" />
                        <path d="M4 18 C22 18, 36 32, 36 58" strokeWidth="1.6" strokeLinecap="round" />
                        <path d="M18 4 C20 22, 34 36, 60 36" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                    <span className="soft-mote soft-mote-1" />
                    <span className="soft-mote soft-mote-2" />
                    <span className="soft-mote soft-mote-3" />
                </div>
            )}

            {opened && layoutStyle === 'netflix' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="cinema-vignette" />
                    <span className="cinema-sheen" />
                </div>
            )}

            {opened && layoutStyle === 'spotify' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="spotify-ambient-orb" />
                </div>
            )}

            {opened && layoutStyle === 'boarding_pass' && (
                <div className="decor-layer" aria-hidden="true">
                    <svg className="flight-arc-decor" viewBox="0 0 400 800" fill="none" preserveAspectRatio="none">
                        <path d="M-20 120 Q 210 260 420 90" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.2" />
                        <path d="M-20 680 Q 190 540 420 710" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.16" />
                    </svg>
                </div>
            )}

            {opened && overlayVariant === 'falling_petals' && (
                <div className="petal-field" aria-hidden="true">
                    <span className="petal-piece petal-1" />
                    <span className="petal-piece petal-2" />
                    <span className="petal-piece petal-3" />
                    <span className="petal-piece petal-4" />
                    <span className="petal-piece petal-5" />
                </div>
            )}

            {!opened && openingVariant === 'ribbon_curtain' && !isSpecialCover && (
                <>
                    <div className={`curtain-panel curtain-left ${envStage >= 1 ? 'curtain-left-open' : ''}`} />
                    <div className={`curtain-panel curtain-right ${envStage >= 1 ? 'curtain-right-open' : ''}`} />
                </>
            )}

            {opened && layoutStyle === 'stage_3d' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="stage3d-ambient-grid" />
                </div>
            )}

            {opened && layoutStyle === 'velocity_3d' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="vel3d-speed-frame" />
                </div>
            )}

            {opened && layoutStyle === 'photobooth' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="pb-sprocket pb-sprocket-left" />
                    <span className="pb-sprocket pb-sprocket-right" />
                </div>
            )}

            {opened && layoutStyle === 'newspaper' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="news-paper-grain" />
                </div>
            )}

            {opened && layoutStyle === 'retro' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="retro-edge retro-edge-top" />
                    <span className="retro-edge retro-edge-bottom" />
                    <span className="retro-scan" />
                </div>
            )}

            {opened && layoutStyle === 'mono' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="mono-grain" />
                    <span className="mono-frame" />
                </div>
            )}

            {opened && layoutStyle === 'red_black' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="rb-corner-tr" />
                    <span className="rb-corner-bl" />
                    <span className="rb-sweep" />
                </div>
            )}

            {opened && layoutStyle === 'rose_garden' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="rose-petal" />
                    <span className="rose-petal" />
                    <span className="rose-petal" />
                    <span className="rose-petal" />
                    <span className="rose-petal" />
                    <span className="rose-petal" />
                    <span className="rose-petal" />
                </div>
            )}

            {opened && layoutStyle === 'forest' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="forest-beam" />
                    <svg className="forest-leaf forest-leaf-left" viewBox="0 0 160 160" fill="none">
                        <path d="M0 0C40 20 70 50 120 140" stroke="#2f6b3f" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M30 22C50 6 78 12 84 34C62 44 40 38 30 22Z" fill="#2f6b3f" opacity="0.85" />
                        <path d="M52 52C76 38 104 48 106 72C82 80 60 72 52 52Z" fill="#3f8a52" opacity="0.85" />
                    </svg>
                    <svg className="forest-leaf forest-leaf-right scale-x-[-1]" viewBox="0 0 160 160" fill="none">
                        <path d="M0 0C40 20 70 50 120 140" stroke="#2f6b3f" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M30 22C50 6 78 12 84 34C62 44 40 38 30 22Z" fill="#3f8a52" opacity="0.85" />
                        <path d="M52 52C76 38 104 48 106 72C82 80 60 72 52 52Z" fill="#2f6b3f" opacity="0.85" />
                    </svg>
                    <span className="forest-firefly" />
                    <span className="forest-firefly" />
                    <span className="forest-firefly" />
                </div>
            )}

            {opened && layoutStyle === 'ocean' && (
                <div className="decor-layer" aria-hidden="true">
                    <span className="ocean-bubble" />
                    <span className="ocean-bubble" />
                    <span className="ocean-bubble" />
                    <span className="ocean-bubble" />
                    <svg className="ocean-wave ocean-wave-back" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M0 60C150 20 450 100 600 60C750 20 1050 100 1200 60L1200 120L0 120Z" fill="#7cc6e0" fillOpacity="0.45" />
                    </svg>
                    <svg className="ocean-wave" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M0 70C150 30 450 110 600 70C750 30 1050 110 1200 70L1200 120L0 120Z" fill="#0a7ea4" fillOpacity="0.4" />
                    </svg>
                </div>
            )}
        </>
    );
}
