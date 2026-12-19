interface RibbonProps {
    variant?: 'none' | 'bow_top' | 'bookmark' | 'wax_seal' | 'corner_satin' | string;
    brand?: boolean;
    className?: string;
}

export function Ribbon({ variant = 'bow_top', brand = false, className = '' }: RibbonProps) {
    if (!variant || variant === 'none') {
        return null;
    }
    const fillClass = brand ? 'ribbon-brand-fill' : 'ribbon-fill';
    const strokeClass = brand ? 'ribbon-brand-stroke' : 'ribbon-stroke';

    if (variant === 'bookmark') {
        return <span className={`ribbon-bookmark-flag block h-9 w-5 ${className}`} aria-hidden="true" />;
    }

    if (variant === 'wax_seal') {
        return (
            <span className={`inline-flex items-center gap-2 ${className}`} aria-hidden="true">
                <span className="h-px w-8 bg-crimson-700/30" />
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-crimson-700 text-xs font-semibold text-white shadow-md">
                    CH
                </span>
                <span className="h-px w-8 bg-crimson-700/30" />
            </span>
        );
    }

    if (variant === 'corner_satin') {
        return <span className={`ribbon-corner-strip block h-1.5 w-14 rounded-full ${className}`} aria-hidden="true" />;
    }

    return (
        <svg className={`anim-ribbon-sway h-9 w-16 ${className}`} viewBox="0 0 64 36" fill="none" aria-hidden="true">
            <path d="M32 16C26 8 15 6 12 12C9 18 18 23 32 17Z" className={`${fillClass}`} opacity="0.22" />
            <path d="M32 16C38 8 49 6 52 12C55 18 46 23 32 17Z" className={`${fillClass}`} opacity="0.22" />
            <path d="M32 16C26 8 15 6 12 12C9 18 18 23 32 17Z" className={strokeClass} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M32 16C38 8 49 6 52 12C55 18 46 23 32 17Z" className={strokeClass} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M31 18L22 33" className={strokeClass} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M33 18L42 33" className={strokeClass} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="32" cy="17" r="3" className={fillClass} />
        </svg>
    );
}
