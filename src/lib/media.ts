import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { RIBBON_ICON_PATHS, RIBBON_KNOT_INNER, RIBBON_KNOT_OUTER, RIBBON_VIEWBOX } from '@/lib/brand-logo';
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, OG_SAFE_HEIGHT, OG_SAFE_TOP } from '@/lib/og-image';
import {
    STORY_CARD_HEIGHT,
    STORY_CARD_WIDTH,
    resolveStoryFontSpec,
    resolveStoryPalette,
} from '@/lib/story-card';

sharp.concurrency(1);
sharp.cache(false);

const UPLOADS_ROOT = path.resolve(process.cwd(), 'public', 'uploads');
const FONT_DIR = path.resolve(process.cwd(), 'src', 'assets', 'fonts');

let cachedRegularFont: Buffer | null = null;
let cachedBoldFont: Buffer | null = null;
const cachedStoryFonts = new Map<string, Buffer>();

function loadStoryFont(fileName: string): Buffer {
    const existing = cachedStoryFonts.get(fileName);
    if (existing) {
        return existing;
    }
    const loaded = fs.readFileSync(path.join(FONT_DIR, fileName));
    cachedStoryFonts.set(fileName, loaded);
    return loaded;
}

function getOgFonts(): Array<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }> {
    if (!cachedRegularFont) {
        cachedRegularFont = fs.readFileSync(path.join(FONT_DIR, 'Poppins-Regular.ttf'));
    }
    if (!cachedBoldFont) {
        cachedBoldFont = fs.readFileSync(path.join(FONT_DIR, 'Poppins-Bold.ttf'));
    }
    return [
        { name: 'Poppins', data: cachedRegularFont, weight: 400, style: 'normal' },
        { name: 'Poppins', data: cachedBoldFont, weight: 700, style: 'normal' },
    ];
}

export async function saveOptimizedImage(
    buffer: Buffer,
    folder: string,
    maxDimension = 1400,
    quality = 82,
): Promise<string> {
    const dir = path.join(UPLOADS_ROOT, folder);
    await fsp.mkdir(dir, { recursive: true });
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.jpg`;
    const fullPath = path.join(dir, fileName);

    await sharp(buffer)
        .rotate()
        .resize({ width: maxDimension, height: maxDimension, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality, progressive: true, mozjpeg: true })
        .toFile(fullPath);

    return `${folder}/${fileName}`;
}

export async function saveUploadedFile(
    buffer: Buffer,
    folder: string,
    originalExt: string,
): Promise<string> {
    const dir = path.join(UPLOADS_ROOT, folder);
    await fsp.mkdir(dir, { recursive: true });
    const cleanExt = originalExt.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin';
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${cleanExt}`;
    await fsp.writeFile(path.join(dir, fileName), buffer);
    return `${folder}/${fileName}`;
}

export async function deleteUploadedFile(relPath: string | null | undefined): Promise<void> {
    if (!relPath || relPath.startsWith('images/')) {
        return;
    }
    const clean = relPath.replace(/^[/]?uploads[/]/, '');
    const target = path.resolve(UPLOADS_ROOT, clean);
    if (!target.startsWith(UPLOADS_ROOT)) {
        return;
    }
    try {
        await fsp.unlink(target);
    } catch {
        return;
    }
}

function resolvePublicImagePath(imagePath: string | null | undefined): string | null {
    if (!imagePath) {
        return null;
    }
    const clean = imagePath.replace(/^[/]/, '');
    const candidate = clean.startsWith('images/') || clean.startsWith('uploads/')
        ? path.resolve(process.cwd(), 'public', clean)
        : path.resolve(UPLOADS_ROOT, clean);
    const publicRoot = path.resolve(process.cwd(), 'public');
    if (!candidate.startsWith(publicRoot)) {
        return null;
    }
    return candidate;
}

export async function renderOgCoverJpeg(input: {
    title: string;
    subtitle: string;
    eventLabel: string;
    guestName: string | null;
    siteName: string;
    imagePath: string | null;
    imagePaths?: Array<string | null | undefined>;
}): Promise<Buffer> {
    const width = OG_IMAGE_WIDTH;
    const height = OG_IMAGE_HEIGHT;
    const safeHeight = OG_SAFE_HEIGHT;
    const safeTop = OG_SAFE_TOP;

    const candidateList = [
        ...(input.imagePaths ?? []),
        input.imagePath,
    ];
    const resolvedPaths: string[] = [];
    const seenPaths = new Set<string>();
    for (const raw of candidateList) {
        const resolved = resolvePublicImagePath(raw ?? null);
        if (resolved && !seenPaths.has(resolved)) {
            seenPaths.add(resolved);
            resolvedPaths.push(resolved);
        }
        if (resolvedPaths.length >= 3) {
            break;
        }
    }

    let baseBuffer: Buffer;
    if (resolvedPaths.length === 0) {
        baseBuffer = await sharp({
            create: { width, height, channels: 3, background: { r: 133, g: 27, b: 43 } },
        })
            .jpeg()
            .toBuffer();
    } else if (resolvedPaths.length >= 2) {
        try {
            const count = resolvedPaths.length;
            const gap = 4;
            const totalGap = gap * (count - 1);
            const tileWidth = Math.floor((width - totalGap) / count);
            const composites: Array<{ input: Buffer; top: number; left: number }> = [];

            for (let i = 0; i < count; i++) {
                const isLast = i === count - 1;
                const w = isLast ? width - (tileWidth + gap) * (count - 1) : tileWidth;
                const buf = await sharp(resolvedPaths[i])
                    .resize(w, height, { fit: 'cover', position: 'attention' })
                    .jpeg({ quality: 88 })
                    .toBuffer();
                composites.push({ input: buf, top: 0, left: i * (tileWidth + gap) });
            }

            baseBuffer = await sharp({
                create: { width, height, channels: 3, background: { r: 255, g: 255, b: 255 } },
            })
                .composite(composites)
                .jpeg({ quality: 88 })
                .toBuffer();
        } catch {
            baseBuffer = await sharp({
                create: { width, height, channels: 3, background: { r: 133, g: 27, b: 43 } },
            })
                .jpeg()
                .toBuffer();
        }
    } else {
        const imgPath = resolvedPaths[0];
        try {
            const backdrop = await sharp(imgPath)
                .resize(width, height, { fit: 'cover', position: 'centre' })
                .blur(26)
                .modulate({ brightness: 0.66 })
                .jpeg()
                .toBuffer();
            const photo = await sharp(imgPath)
                .resize(width, safeHeight, { fit: 'inside', withoutEnlargement: false })
                .jpeg()
                .toBuffer({ resolveWithObject: true });
            baseBuffer = await sharp({
                create: { width, height, channels: 3, background: { r: 20, g: 7, b: 10 } },
            })
                .composite([
                    { input: backdrop, top: 0, left: 0 },
                    { input: photo.data, top: safeTop, left: Math.round((width - photo.info.width) / 2) },
                ])
                .jpeg()
                .toBuffer();
        } catch {
            baseBuffer = await sharp({
                create: { width, height, channels: 3, background: { r: 133, g: 27, b: 43 } },
            })
                .jpeg()
                .toBuffer();
        }
    }

    const title = input.title.slice(0, 42);
    const subtitle = input.subtitle.slice(0, 64);
    const eventLabel = input.eventLabel.slice(0, 32);
    const siteName = input.siteName.slice(0, 32);
    const guest = input.guestName ? input.guestName.slice(0, 38) : null;

    const scrimSvg = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
            <defs>
                <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#14070A" stop-opacity="0.90"/>
                    <stop offset="56%" stop-color="#14070A" stop-opacity="0.62"/>
                    <stop offset="100%" stop-color="#14070A" stop-opacity="0.18"/>
                </linearGradient>
                <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#14070A" stop-opacity="0.52"/>
                    <stop offset="18%" stop-color="#14070A" stop-opacity="0.12"/>
                    <stop offset="50%" stop-color="#14070A" stop-opacity="0"/>
                    <stop offset="82%" stop-color="#14070A" stop-opacity="0.12"/>
                    <stop offset="100%" stop-color="#14070A" stop-opacity="0.52"/>
                </linearGradient>
            </defs>
            <rect width="${width}" height="${height}" fill="url(#scrim)"/>
            <rect width="${width}" height="${height}" fill="url(#edge)"/>
            <rect x="0" y="0" width="${width}" height="10" fill="#851B2B"/>
        </svg>`,
    );

    const h = React.createElement;
    const overlayElement = h(
        'div',
        { tw: 'flex h-full w-full flex-col justify-between bg-transparent px-16 py-14 font-sans' },
        h(
            'div',
            { tw: 'flex flex-col items-start' },
            h(
                'div',
                { tw: 'flex items-center rounded-full bg-[#851B2B] px-6 py-2 text-[20px] font-bold text-white' },
                eventLabel,
            ),
            h(
                'div',
                { tw: 'mt-8 text-[64px] font-bold leading-tight text-white' },
                title,
            ),
            h(
                'div',
                { tw: 'mt-3 text-[28px] font-normal text-[#FCE7EB]' },
                subtitle,
            ),
        ),
        h(
            'div',
            { tw: 'flex flex-col items-start' },
            guest
                ? h(
                      'div',
                      { tw: 'mb-7 flex min-w-[480px] flex-col rounded-2xl border-l-8 border-[#851B2B] bg-white/95 px-7 py-5' },
                      h('div', { tw: 'text-[20px] font-normal text-[#6E6E78]' }, 'Kepada Yth.'),
                      h('div', { tw: 'mt-1 text-[34px] font-bold text-[#18181B]' }, guest),
                  )
                : null,
            h(
                'div',
                { tw: 'flex items-center' },
                h(
                    'div',
                    { tw: 'mr-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#851B2B]' },
                    h(
                        'svg',
                        { width: 26, height: 26, viewBox: RIBBON_VIEWBOX, fill: 'none' },
                        ...RIBBON_ICON_PATHS.map((d) => h('path', { fill: '#FFFFFF', d })),
                        h('circle', { cx: RIBBON_KNOT_OUTER.cx, cy: RIBBON_KNOT_OUTER.cy, r: RIBBON_KNOT_OUTER.r, fill: '#FFFFFF' }),
                        h('circle', { cx: RIBBON_KNOT_INNER.cx, cy: RIBBON_KNOT_INNER.cy, r: RIBBON_KNOT_INNER.r, fill: '#851B2B' }),
                    ),
                ),
                h('div', { tw: 'text-[22px] font-bold text-white' }, siteName),
            ),
        ),
    );

    const textLayerResponse = new ImageResponse(overlayElement, {
        width,
        height: safeHeight,
        fonts: getOgFonts(),
    });
    const textLayerBuffer = Buffer.from(await textLayerResponse.arrayBuffer());

    return sharp(baseBuffer)
        .composite([
            { input: scrimSvg, top: 0, left: 0 },
            { input: textLayerBuffer, top: safeTop, left: 0 },
        ])
        .jpeg({ quality: 88, progressive: true })
        .toBuffer();
}

export async function renderStoryCardJpeg(input: {
    title: string;
    eventDateLabel: string;
    eventLabel: string;
    guestName: string;
    sessionLabel?: string | null;
    siteName: string;
    styleToken: string;
    imagePath: string | null;
}): Promise<Buffer> {
    const width = STORY_CARD_WIDTH;
    const height = STORY_CARD_HEIGHT;
    const palette = resolveStoryPalette(input.styleToken);
    const fontSpec = resolveStoryFontSpec(input.styleToken);
    const imgPath = resolvePublicImagePath(input.imagePath);

    let baseBuffer: Buffer;
    if (!imgPath) {
        baseBuffer = await sharp({
            create: { width, height, channels: 3, background: palette.bg },
        })
            .jpeg()
            .toBuffer();
    } else {
        try {
            baseBuffer = await sharp(imgPath)
                .resize(width, height, { fit: 'cover', position: 'centre' })
                .modulate({ brightness: 0.92 })
                .jpeg()
                .toBuffer();
        } catch {
            baseBuffer = await sharp({
                create: { width, height, channels: 3, background: palette.bg },
            })
                .jpeg()
                .toBuffer();
        }
    }

    const title = input.title.slice(0, 48);
    const eventDateLabel = input.eventDateLabel.slice(0, 48);
    const eventLabel = input.eventLabel.slice(0, 32);
    const guestName = input.guestName.slice(0, 38);
    const sessionLabel = input.sessionLabel ? input.sessionLabel.slice(0, 44) : null;
    const siteName = input.siteName.slice(0, 32);
    const titleSize = Math.round(92 * fontSpec.sizeScale);

    const scrimSvg = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
            <defs>
                <linearGradient id="storyScrim" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${palette.scrimTop}"/>
                    <stop offset="28%" stop-color="rgba(0,0,0,0.06)"/>
                    <stop offset="56%" stop-color="rgba(0,0,0,0.22)"/>
                    <stop offset="100%" stop-color="${palette.scrimBottom}"/>
                </linearGradient>
            </defs>
            <rect width="${width}" height="${height}" fill="url(#storyScrim)"/>
            <rect x="0" y="0" width="${width}" height="12" fill="${palette.accent}"/>
        </svg>`,
    );

    const h = React.createElement;
    const overlayElement = h(
        'div',
        {
            style: {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                width: '100%',
                height: '100%',
                padding: '112px 76px 128px 76px',
                backgroundColor: 'transparent',
                fontFamily: 'Poppins',
            },
        },
        h(
            'div',
            { style: { display: 'flex', justifyContent: 'center', width: '100%' } },
            h(
                'div',
                {
                    style: {
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '999px',
                        backgroundColor: palette.badgeBg,
                        color: palette.badgeInk,
                        padding: '16px 38px',
                        fontSize: '28px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                    },
                },
                eventLabel,
            ),
        ),
        h(
            'div',
            {
                style: {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '100%',
                },
            },
            h(
                'div',
                {
                    style: {
                        display: 'flex',
                        textAlign: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        fontFamily: fontSpec.family,
                        fontWeight: fontSpec.weight,
                        fontSize: `${titleSize}px`,
                        lineHeight: 1.12,
                        letterSpacing: fontSpec.letterSpacing,
                        textTransform: fontSpec.uppercase ? 'uppercase' : 'none',
                        maxWidth: '920px',
                    },
                },
                title,
            ),
            h(
                'div',
                {
                    style: {
                        display: 'flex',
                        marginTop: '24px',
                        color: palette.subtleText,
                        fontSize: '34px',
                        fontWeight: 400,
                        textAlign: 'center',
                    },
                },
                eventDateLabel,
            ),
            h(
                'div',
                {
                    style: {
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        width: '100%',
                        maxWidth: '820px',
                        marginTop: '64px',
                        borderRadius: '36px',
                        backgroundColor: palette.cardBg,
                        borderTop: `8px solid ${palette.accent}`,
                        padding: '44px 48px',
                    },
                },
                h(
                    'div',
                    {
                        style: {
                            display: 'flex',
                            color: palette.accent,
                            fontSize: '26px',
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                        },
                    },
                    'Saya akan hadir',
                ),
                h(
                    'div',
                    {
                        style: {
                            display: 'flex',
                            marginTop: '16px',
                            color: palette.cardInk,
                            fontSize: '52px',
                            fontWeight: 700,
                            textAlign: 'center',
                            lineHeight: 1.15,
                        },
                    },
                    guestName,
                ),
                sessionLabel
                    ? h(
                          'div',
                          {
                              style: {
                                  display: 'flex',
                                  marginTop: '14px',
                                  color: palette.cardMuted,
                                  fontSize: '26px',
                                  fontWeight: 400,
                                  textAlign: 'center',
                              },
                          },
                          sessionLabel,
                      )
                    : null,
            ),
            h(
                'div',
                {
                    style: {
                        display: 'flex',
                        alignItems: 'center',
                        marginTop: '72px',
                    },
                },
                h(
                    'div',
                    {
                        style: {
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '52px',
                            height: '52px',
                            borderRadius: '14px',
                            backgroundColor: palette.accent,
                            marginRight: '18px',
                        },
                    },
                    h(
                        'svg',
                        { width: 38, height: 38, viewBox: RIBBON_VIEWBOX, fill: 'none' },
                        ...RIBBON_ICON_PATHS.map((d) => h('path', { fill: palette.accentInk, d })),
                        h('circle', { cx: RIBBON_KNOT_OUTER.cx, cy: RIBBON_KNOT_OUTER.cy, r: RIBBON_KNOT_OUTER.r, fill: palette.accentInk }),
                        h('circle', { cx: RIBBON_KNOT_INNER.cx, cy: RIBBON_KNOT_INNER.cy, r: RIBBON_KNOT_INNER.r, fill: palette.accent }),
                    ),
                ),
                h(
                    'div',
                    {
                        style: {
                            display: 'flex',
                            color: '#FFFFFF',
                            fontSize: '30px',
                            fontWeight: 700,
                            letterSpacing: '0.01em',
                        },
                    },
                    siteName,
                ),
            ),
        ),
    );

    const displayFont = loadStoryFont(fontSpec.fileName);
    const textLayerResponse = new ImageResponse(overlayElement, {
        width,
        height,
        fonts: [
            ...getOgFonts(),
            { name: fontSpec.family, data: displayFont, weight: fontSpec.weight, style: 'normal' },
        ],
    });
    const textLayerBuffer = Buffer.from(await textLayerResponse.arrayBuffer());

    return sharp(baseBuffer)
        .composite([
            { input: scrimSvg, top: 0, left: 0 },
            { input: textLayerBuffer, top: 0, left: 0 },
        ])
        .jpeg({ quality: 88, progressive: true })
        .toBuffer();
}
