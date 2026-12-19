import { THEME_FONT_TOKENS } from '@/lib/themes';

export const STORY_CARD_WIDTH = 1080;
export const STORY_CARD_HEIGHT = 1920;

export interface StoryThemePalette {
    bg: string;
    accent: string;
    accentInk: string;
    scrimTop: string;
    scrimBottom: string;
    cardBg: string;
    cardInk: string;
    cardMuted: string;
    subtleText: string;
    badgeBg: string;
    badgeInk: string;
}

export interface StoryFontSpec {
    family: string;
    fileName: string;
    weight: 400 | 600;
    sizeScale: number;
    uppercase: boolean;
    letterSpacing: string;
}

const FONT_SPECS: Record<string, StoryFontSpec> = {
    'font-wedding-serif': {
        family: 'StorySerif',
        fileName: 'CormorantGaramond-Regular.ttf',
        weight: 600,
        sizeScale: 1.06,
        uppercase: false,
        letterSpacing: '0.01em',
    },
    'font-wedding-script': {
        family: 'StoryScript',
        fileName: 'PinyonScript-Regular.ttf',
        weight: 400,
        sizeScale: 1.24,
        uppercase: false,
        letterSpacing: '0em',
    },
    'font-wedding-script-alt': {
        family: 'StoryScriptAlt',
        fileName: 'GreatVibes-Regular.ttf',
        weight: 400,
        sizeScale: 1.2,
        uppercase: false,
        letterSpacing: '0em',
    },
    'font-wedding-display': {
        family: 'StoryDisplay',
        fileName: 'PlayfairDisplay-Regular.ttf',
        weight: 600,
        sizeScale: 1,
        uppercase: false,
        letterSpacing: '0em',
    },
    'font-wedding-latin': {
        family: 'StoryLatin',
        fileName: 'Cinzel-Regular.ttf',
        weight: 600,
        sizeScale: 0.88,
        uppercase: true,
        letterSpacing: '0.08em',
    },
    'font-wedding-classic': {
        family: 'StoryClassic',
        fileName: 'DMSerifDisplay-Regular.ttf',
        weight: 400,
        sizeScale: 1,
        uppercase: false,
        letterSpacing: '0em',
    },
};

const DEFAULT_PALETTE: StoryThemePalette = {
    bg: '#1c0c10',
    accent: '#851b2b',
    accentInk: '#ffffff',
    scrimTop: 'rgba(20, 7, 10, 0.56)',
    scrimBottom: 'rgba(20, 7, 10, 0.90)',
    cardBg: 'rgba(255, 255, 255, 0.94)',
    cardInk: '#18181b',
    cardMuted: '#52525b',
    subtleText: '#f5d7dc',
    badgeBg: 'rgba(133, 27, 43, 0.92)',
    badgeInk: '#ffffff',
};

const PALETTES: Record<string, Partial<StoryThemePalette>> = {
    'theme-emerald-silk': {
        bg: '#122921',
        accent: '#caa767',
        accentInk: '#122921',
        scrimTop: 'rgba(10, 26, 20, 0.62)',
        scrimBottom: 'rgba(10, 26, 20, 0.92)',
        subtleText: '#e6d8b9',
        badgeBg: 'rgba(202, 167, 103, 0.92)',
        badgeInk: '#122921',
    },
    'theme-nikahflix': {
        bg: '#0d0d0d',
        accent: '#e50914',
        accentInk: '#ffffff',
        scrimTop: 'rgba(0, 0, 0, 0.64)',
        scrimBottom: 'rgba(0, 0, 0, 0.94)',
        subtleText: '#f4f4f5',
        badgeBg: 'rgba(229, 9, 20, 0.94)',
        badgeInk: '#ffffff',
    },
    'theme-playlist-cinta': {
        bg: '#121212',
        accent: '#1db954',
        accentInk: '#08150c',
        scrimTop: 'rgba(8, 8, 8, 0.62)',
        scrimBottom: 'rgba(8, 8, 8, 0.92)',
        subtleText: '#d4f5df',
        badgeBg: 'rgba(29, 185, 84, 0.94)',
        badgeInk: '#08150c',
    },
    'theme-redblack': {
        bg: '#0b0b0c',
        accent: '#e11d2e',
        accentInk: '#ffffff',
        scrimTop: 'rgba(8, 8, 10, 0.62)',
        scrimBottom: 'rgba(8, 8, 10, 0.94)',
        subtleText: '#f4f4f5',
        badgeBg: 'rgba(225, 29, 46, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-botanical-sage': {
        bg: '#1b2820',
        accent: '#395642',
        accentInk: '#ffffff',
        scrimTop: 'rgba(20, 32, 24, 0.56)',
        scrimBottom: 'rgba(20, 32, 24, 0.90)',
        subtleText: '#dce5de',
        badgeBg: 'rgba(57, 86, 66, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-forest': {
        bg: '#17261b',
        accent: '#2f6b3f',
        accentInk: '#ffffff',
        scrimTop: 'rgba(15, 36, 22, 0.60)',
        scrimBottom: 'rgba(15, 36, 22, 0.92)',
        subtleText: '#dcebd2',
        badgeBg: 'rgba(47, 107, 63, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-ocean': {
        bg: '#0c2a3d',
        accent: '#0a7ea4',
        accentInk: '#ffffff',
        scrimTop: 'rgba(10, 42, 62, 0.58)',
        scrimBottom: 'rgba(10, 42, 62, 0.90)',
        subtleText: '#d3ecf6',
        badgeBg: 'rgba(10, 126, 164, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-porcelain-navy': {
        bg: '#152236',
        accent: '#1e3a5f',
        accentInk: '#ffffff',
        scrimTop: 'rgba(16, 28, 46, 0.58)',
        scrimBottom: 'rgba(16, 28, 46, 0.92)',
        subtleText: '#dce6f3',
        badgeBg: 'rgba(30, 58, 95, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-rose-garden': {
        bg: '#3a1620',
        accent: '#b3294e',
        accentInk: '#ffffff',
        scrimTop: 'rgba(58, 22, 32, 0.52)',
        scrimBottom: 'rgba(58, 22, 32, 0.88)',
        subtleText: '#fbdde4',
        badgeBg: 'rgba(179, 41, 78, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-retro': {
        bg: '#2b2d42',
        accent: '#e4572e',
        accentInk: '#ffffff',
        scrimTop: 'rgba(43, 45, 66, 0.56)',
        scrimBottom: 'rgba(43, 45, 66, 0.92)',
        subtleText: '#fbd9c8',
        badgeBg: 'rgba(228, 87, 46, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-newspaper': {
        bg: '#111111',
        accent: '#111111',
        accentInk: '#ffffff',
        scrimTop: 'rgba(12, 12, 12, 0.62)',
        scrimBottom: 'rgba(12, 12, 12, 0.94)',
        subtleText: '#e5e5e5',
        badgeBg: 'rgba(17, 17, 17, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-bw': {
        bg: '#0a0a0a',
        accent: '#0a0a0a',
        accentInk: '#ffffff',
        scrimTop: 'rgba(10, 10, 10, 0.58)',
        scrimBottom: 'rgba(10, 10, 10, 0.94)',
        subtleText: '#e5e5e5',
        badgeBg: 'rgba(10, 10, 10, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-stage-3d': {
        bg: '#0f0f14',
        accent: '#b91c34',
        accentInk: '#ffffff',
        scrimTop: 'rgba(12, 12, 18, 0.64)',
        scrimBottom: 'rgba(12, 12, 18, 0.94)',
        subtleText: '#e4e4ec',
        badgeBg: 'rgba(185, 28, 52, 0.92)',
        badgeInk: '#ffffff',
    },
    'theme-velocity-3d': {
        bg: '#0b0a0e',
        accent: '#c81e38',
        accentInk: '#ffffff',
        scrimTop: 'rgba(11, 10, 14, 0.64)',
        scrimBottom: 'rgba(11, 10, 14, 0.94)',
        subtleText: '#eceaf2',
        badgeBg: 'rgba(200, 30, 56, 0.92)',
        badgeInk: '#ffffff',
    },
};

export function resolveStoryPalette(styleToken: string): StoryThemePalette {
    return {
        ...DEFAULT_PALETTE,
        ...(PALETTES[styleToken] ?? {}),
    };
}

export function resolveStoryFontSpec(styleToken: string): StoryFontSpec {
    const token = THEME_FONT_TOKENS[styleToken] ?? 'font-wedding-display';
    return FONT_SPECS[token] ?? FONT_SPECS['font-wedding-display'];
}
