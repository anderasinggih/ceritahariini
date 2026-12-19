import { THEME_FONT_TOKENS, photoToneClass } from '@/lib/themes';

export interface ThemeCoverArtData {
    name: string;
    styleToken: string;
    layoutStyle: string;
    previewUrl: string | null;
    previewTitle: string;
    previewSubtitle: string;
    previewBadge: string;
}

export function ThemeCoverArt({ theme }: { theme: ThemeCoverArtData }) {
    const tone = photoToneClass(theme.layoutStyle);
    const img = theme.previewUrl || '/images/demo/couple-editorial-1.jpg';
    const fontClass = THEME_FONT_TOKENS[theme.styleToken] ?? 'font-wedding-display';

    if (theme.layoutStyle === 'newspaper') {
        return (
            <div className={`${fontClass} inv-canvas flex h-full w-full flex-col justify-between p-2.5 text-[#111111] sm:p-3`}>
                <div>
                    <div className="border-y-2 border-[#111111] py-0.5 text-center text-[7px] font-semibold uppercase tracking-[0.22em] sm:text-[8px]">
                        Edisi Khusus
                    </div>
                    <div className="inv-display-font mt-1.5 truncate text-center text-lg leading-tight sm:text-xl">
                        {theme.previewTitle}
                    </div>
                </div>
                <div className="my-1.5 flex-1 overflow-hidden border border-[#111111]/40">
                    <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="photo-tone-mono h-full w-full object-cover" />
                </div>
                <div className="border-t border-[#111111]/40 pt-1 text-center text-[8px] font-medium text-[#3f3f46] sm:text-[9px]">
                    {theme.previewSubtitle}
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'photobooth') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col justify-between bg-[#f4f2ee] p-2.5 text-[#18181b] sm:p-3`}>
                <div className="flex flex-1 flex-col gap-1.5 bg-white p-1.5 shadow-sm">
                    <div className="flex-1 overflow-hidden">
                        <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className={`${tone} h-full w-full object-cover`} />
                    </div>
                    <div className="px-1 pb-0.5 text-center">
                        <div className="inv-display-font truncate text-base leading-tight sm:text-lg">{theme.previewTitle}</div>
                        <div className="truncate text-[8px] text-zinc-500 sm:text-[9px]">{theme.previewSubtitle}</div>
                    </div>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[7px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                    <span>Strip 01</span>
                    <span>{theme.previewBadge}</span>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'boarding_pass') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col justify-between bg-[#eef2f6] p-2.5 text-[#142238] sm:p-3`}>
                <div className="flex h-full flex-col justify-between overflow-hidden rounded-xl bg-white shadow-sm">
                    <div className="flex items-center justify-between bg-[#851b2b] px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                        <span>Boarding Pass</span>
                        <span>VIP</span>
                    </div>
                    <div className="relative mx-2.5 mt-2 flex-1 overflow-hidden rounded-lg">
                        <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="h-full w-full object-cover" />
                    </div>
                    <div className="border-t border-dashed border-[#cbd5e1] px-2.5 py-2 text-center">
                        <div className="inv-display-font truncate text-base leading-tight sm:text-lg">{theme.previewTitle}</div>
                        <div className="mt-0.5 truncate text-[8px] text-[#566882] sm:text-[9px]">{theme.previewSubtitle}</div>
                    </div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'netflix') {
        return (
            <div className={`${fontClass} relative h-full w-full overflow-hidden bg-[#0d0d0d] text-white`}>
                <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="h-full w-full object-cover" />
                <div className="inv-cover-scrim absolute inset-0" />
                <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-3.5">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold tracking-tight text-[#e50914] sm:text-xs">NIKAHFLIX</span>
                        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[8px] font-medium">HD</span>
                    </div>
                    <div>
                        <div className="text-[8px] font-semibold text-[#46d369] sm:text-[9px]">{theme.previewBadge}</div>
                        <div className="inv-display-font mt-0.5 truncate text-xl leading-tight sm:text-2xl">{theme.previewTitle}</div>
                        <div className="mt-0.5 truncate text-[9px] text-white/80 sm:text-[10px]">{theme.previewSubtitle}</div>
                    </div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'spotify') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col justify-between bg-[#121212] p-3 text-white sm:p-3.5`}>
                <div className="flex items-center justify-between text-[8px] text-white/65 sm:text-[9px]">
                    <span>Playlist</span>
                    <span className="h-2 w-2 rounded-full bg-[#1db954]" />
                </div>
                <div className="mx-auto my-2 aspect-square w-[72%] overflow-hidden rounded-xl shadow-lg">
                    <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="text-center">
                    <div className="inv-display-font truncate text-base leading-tight sm:text-lg">{theme.previewTitle}</div>
                    <div className="mt-0.5 truncate text-[8px] text-white/70 sm:text-[9px]">{theme.previewSubtitle}</div>
                    <div className="mx-auto mt-2 h-0.5 w-3/4 overflow-hidden rounded-full bg-white/20">
                        <div className="h-full w-2/3 rounded-full bg-[#1db954]" />
                    </div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'retro') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col justify-between bg-[#f4e8cf] p-2.5 text-[#2b2d42] sm:p-3`}>
                <div className="flex h-full flex-col justify-between rounded-lg border-2 border-[#2b2d42] bg-[#fff6e0] p-2">
                    <div className="flex gap-1">
                        <span className="h-1 flex-1 bg-[#e4572e]" />
                        <span className="h-1 flex-1 bg-[#f2a900]" />
                        <span className="h-1 flex-1 bg-[#1f7a72]" />
                    </div>
                    <div className="my-1.5 flex-1 overflow-hidden rounded border border-[#2b2d42]/60">
                        <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="photo-tone-retro h-full w-full object-cover" />
                    </div>
                    <div className="text-center">
                        <div className="inv-display-font truncate text-base leading-tight sm:text-lg">{theme.previewTitle}</div>
                        <div className="truncate text-[8px] text-[#5a5d78] sm:text-[9px]">{theme.previewSubtitle}</div>
                    </div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'mono') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col justify-between bg-white p-3 text-[#0a0a0a] sm:p-3.5`}>
                <div className="flex items-center justify-between text-[8px] font-medium uppercase tracking-[0.14em] text-zinc-500">
                    <span>{theme.previewBadge}</span>
                    <span>B&amp;W</span>
                </div>
                <div className="mx-auto my-2 w-[78%] flex-1 -rotate-2 overflow-hidden shadow-md">
                    <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="photo-tone-mono h-full w-full object-cover" />
                </div>
                <div className="border-t border-[#0a0a0a] pt-1.5">
                    <div className="inv-display-font truncate text-lg leading-tight sm:text-xl">{theme.previewTitle}</div>
                    <div className="truncate text-[8px] text-zinc-500 sm:text-[9px]">{theme.previewSubtitle}</div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'red_black') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col bg-[#0b0b0c] text-white`}>
                <div className="relative flex-1 overflow-hidden">
                    <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#0b0b0c]" />
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-[#e11d2e]" />
                </div>
                <div className="p-2.5 sm:p-3">
                    <div className="inv-display-font truncate text-base leading-tight sm:text-lg">{theme.previewTitle}</div>
                    <div className="mt-0.5 truncate text-[8px] text-[#e11d2e] sm:text-[9px]">{theme.previewSubtitle}</div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'rose_garden') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col items-center justify-between bg-[#fff7f8] p-3 text-center text-[#3a1620] sm:p-3.5`}>
                <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-[#b3294e]">{theme.previewBadge}</span>
                <div className="my-1.5 w-[74%] flex-1 overflow-hidden rounded-t-full border-2 border-[#f4cdd5] bg-white p-1 shadow-sm">
                    <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="h-full w-full rounded-t-full object-cover" />
                </div>
                <div className="w-full">
                    <div className="inv-display-font truncate text-lg leading-tight sm:text-xl">{theme.previewTitle}</div>
                    <div className="truncate text-[8px] text-[#8a5360] sm:text-[9px]">{theme.previewSubtitle}</div>
                </div>
            </div>
        );
    }

    if (theme.layoutStyle === 'ocean') {
        return (
            <div className={`${fontClass} flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#d8f0fa] via-[#9fd5ea] to-[#0a7ea4] p-3 text-center text-white sm:p-3.5`}>
                <span className="rounded-full bg-white/75 px-2 py-0.5 text-[8px] font-medium text-[#075a77]">{theme.previewBadge}</span>
                <div className="my-1.5 aspect-square w-[68%] overflow-hidden rounded-full shadow-lg ring-4 ring-white/90">
                    <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="w-full">
                    <div className="inv-display-font truncate text-lg leading-tight sm:text-xl">{theme.previewTitle}</div>
                    <div className="truncate text-[8px] text-white/90 sm:text-[9px]">{theme.previewSubtitle}</div>
                </div>
            </div>
        );
    }

    return (
        <div className={`${fontClass} relative h-full w-full overflow-hidden`}>
            <img src={img} alt={`Tema ${theme.name}`} loading="lazy" className={`${tone} h-full w-full object-cover`} />
            <div className="inv-cover-scrim absolute inset-0" />
            <div className="absolute inset-0 flex flex-col justify-between p-3 text-center text-white sm:p-3.5">
                <div className="flex justify-center">
                    <span className="rounded-full bg-black/35 px-2.5 py-0.5 text-[8px] font-medium uppercase tracking-[0.14em] text-white/95 backdrop-blur-sm">
                        {theme.previewBadge}
                    </span>
                </div>
                <div>
                    <div className="inv-display-font truncate text-xl leading-tight sm:text-2xl">{theme.previewTitle}</div>
                    <div className="mt-1 truncate text-[9px] text-white/85 sm:text-[10px]">{theme.previewSubtitle}</div>
                </div>
            </div>
        </div>
    );
}
