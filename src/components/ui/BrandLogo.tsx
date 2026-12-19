import { RIBBON_ICON_PATHS, RIBBON_KNOT_RING_PATH, RIBBON_VIEWBOX } from '@/lib/brand-logo';

interface BrandLogoProps {
    variant?: 'auto' | 'light' | 'crimson' | 'dark';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export function BrandLogo({ variant = 'auto', size = 'md', className = '' }: BrandLogoProps) {
    const iconSize = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-9 w-9' : 'h-7 w-7';
    const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';
    const iconColor =
        variant === 'light'
            ? 'text-white'
            : variant === 'crimson' || variant === 'dark'
              ? 'text-crimson-700'
              : 'text-crimson-700 dark:text-white';
    const wordColor =
        variant === 'light'
            ? 'text-white'
            : variant === 'crimson' || variant === 'dark'
              ? 'text-cocoa-900'
              : 'text-cocoa-900 dark:text-zinc-100';
    const accentWord =
        variant === 'light' ? 'text-crimson-200' : 'text-crimson-700 dark:text-crimson-400';

    return (
        <span className={`inline-flex items-center gap-2 select-none ${className}`}>
            <svg className={`${iconSize} ${iconColor} shrink-0`} viewBox={RIBBON_VIEWBOX} fill="none" aria-hidden="true">
                {RIBBON_ICON_PATHS.map((d, idx) => (
                    <path key={idx} d={d} fill="currentColor" />
                ))}
                <path d={RIBBON_KNOT_RING_PATH} fill="currentColor" fillRule="evenodd" />
            </svg>
            <span className={`${textSize} ${wordColor} font-semibold tracking-tight whitespace-nowrap`}>
                Cerita <span className={accentWord}>Hari Ini</span>
            </span>
        </span>
    );
}
