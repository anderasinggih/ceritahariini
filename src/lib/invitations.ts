import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import {
    eventTypes,
    guests,
    invitationEvents,
    invitationGalleries,
    invitationGifts,
    invitations,
    invitationSections,
    musicTracks,
    orders,
    themes,
    wishes,
    wishReactions,
} from '@/db/schema';
import type { PublicInvitationViewModel } from './demo-content';
import { mediaUrl, parseYouTubeId } from './format';
import { requireSetting } from './settings';
import { ALLOWED_EMOJIS } from './themes';

export function hashVisitor(ip: string, userAgent: string): string {
    return crypto.createHash('sha256').update(`${ip}|${userAgent}`).digest('hex');
}

export function isInvitationActive(inv: { status: string; expiresAt: Date | null }): boolean {
    if (inv.status !== 'active') {
        return false;
    }
    if (inv.expiresAt && inv.expiresAt.getTime() < Date.now()) {
        return false;
    }
    return true;
}

export async function loadPublicInvitationView(input: {
    slug?: string;
    id?: number;
    guestToken?: string | null;
    toName?: string | null;
    visitorHash: string;
    isPreview: boolean;
}): Promise<PublicInvitationViewModel | null> {
    const condition = input.id !== undefined ? eq(invitations.id, input.id) : eq(invitations.slug, input.slug ?? '');
    const invRows = await db.select().from(invitations).where(condition).limit(1);
    const inv = invRows[0];
    if (!inv) {
        return null;
    }
    if (!input.isPreview && !isInvitationActive(inv)) {
        return null;
    }

    const [etRows, themeRows, orderRows, musicRows, sectionRows, eventRows, galleryRows, giftRows, wishRows, siteName] =
        await Promise.all([
            db.select().from(eventTypes).where(eq(eventTypes.id, inv.eventTypeId)).limit(1),
            db.select().from(themes).where(eq(themes.id, inv.themeId)).limit(1),
            db.select({ selectedOptionsJson: orders.selectedOptionsJson, status: orders.status }).from(orders).where(eq(orders.invitationId, inv.id)).orderBy(desc(orders.id)).limit(1),
            inv.musicTrackId ? db.select().from(musicTracks).where(eq(musicTracks.id, inv.musicTrackId)).limit(1) : Promise.resolve([]),
            db
                .select()
                .from(invitationSections)
                .where(eq(invitationSections.invitationId, inv.id))
                .orderBy(asc(invitationSections.sortOrder)),
            db.select().from(invitationEvents).where(eq(invitationEvents.invitationId, inv.id)).orderBy(asc(invitationEvents.sortOrder)),
            db.select().from(invitationGalleries).where(eq(invitationGalleries.invitationId, inv.id)).orderBy(asc(invitationGalleries.sortOrder)),
            db.select().from(invitationGifts).where(eq(invitationGifts.invitationId, inv.id)).orderBy(asc(invitationGifts.sortOrder)),
            db
                .select()
                .from(wishes)
                .where(and(eq(wishes.invitationId, inv.id), eq(wishes.isApproved, true)))
                .orderBy(desc(wishes.createdAt))
                .limit(60),
            requireSetting('site_name'),
        ]);

    const eventType = etRows[0];
    const theme = themeRows[0];
    if (!eventType || !theme) {
        return null;
    }
    const paidOptions = orderRows[0]?.status === 'paid' ? (orderRows[0].selectedOptionsJson ?? []) : null;
    const allowPhotoDisplay = input.isPreview || !paidOptions || paidOptions.includes('dengan_foto') || paidOptions.includes('foto');
    const allowVideoDisplay = input.isPreview || !paidOptions || paidOptions.includes('video');
    const track = musicRows[0] ?? null;

    let guestRow: (typeof guests.$inferSelect) | null = null;
    if (input.guestToken) {
        const gRows = await db
            .select()
            .from(guests)
            .where(and(eq(guests.invitationId, inv.id), eq(guests.slugToken, input.guestToken.trim())))
            .limit(1);
        guestRow = gRows[0] ?? null;
    }

    const wishedRows = guestRow
        ? await db
              .select({ id: wishes.id })
              .from(wishes)
              .where(and(eq(wishes.invitationId, inv.id), eq(wishes.guestId, guestRow.id)))
              .limit(1)
        : await db
              .select({ id: wishes.id })
              .from(wishes)
              .where(and(eq(wishes.invitationId, inv.id), eq(wishes.visitorHash, input.visitorHash)))
              .limit(1);
    const hasWished = wishedRows.length > 0;

    const wishIds = wishRows.map((w) => w.id);
    const reactions = wishIds.length > 0
        ? await db.select().from(wishReactions).where(inArray(wishReactions.wishId, wishIds))
        : [];

    const reactionMap = new Map<number, { counts: Record<string, number>; active: string[] }>();
    for (const w of wishRows) {
        const counts: Record<string, number> = {};
        for (const key of Object.keys(ALLOWED_EMOJIS)) {
            counts[key] = 0;
        }
        reactionMap.set(w.id, { counts, active: [] });
    }
    for (const r of reactions) {
        const bucket = reactionMap.get(r.wishId);
        if (!bucket) {
            continue;
        }
        if (r.emoji in bucket.counts) {
            bucket.counts[r.emoji] += 1;
        }
        if (r.visitorHash === input.visitorHash && !bucket.active.includes(r.emoji)) {
            bucket.active.push(r.emoji);
        }
    }

    let youtubeVideoId: string | null = null;
    let youtubeStartSeconds = inv.youtubeMusicStartSeconds;

    if (inv.youtubeMusicUrl && inv.youtubeMusicUrl.trim() !== '') {
        try {
            youtubeVideoId = parseYouTubeId(inv.youtubeMusicUrl);
        } catch {
            youtubeVideoId = null;
        }
    } else if (!inv.customMusicPath && track && track.isActive && track.youtubeUrl) {
        try {
            youtubeVideoId = parseYouTubeId(track.youtubeUrl);
            youtubeStartSeconds = track.startSeconds || 0;
        } catch {
            youtubeVideoId = null;
        }
    }

    const audioUrl = youtubeVideoId
        ? null
        : inv.customMusicPath
          ? mediaUrl(inv.customMusicPath)
          : track && track.isActive && track.filePath
            ? mediaUrl(track.filePath)
            : null;

    const coverUrl = allowPhotoDisplay ? mediaUrl(inv.coverImagePath) : null;

    const galleryViews = allowPhotoDisplay
        ? galleryRows.map((g) => ({
              id: g.id,
              imagePath: mediaUrl(g.imagePath) || '',
              caption: g.caption,
          }))
        : [];

    const slidePhotoPool = allowPhotoDisplay
        ? Array.from(
              new Set([coverUrl, ...galleryViews.map((g) => g.imagePath)].filter((u): u is string => Boolean(u))),
          )
        : [];

    const enabledSections = sectionRows.filter((s) => s.isEnabled);
    const hasWishesRow = sectionRows.some((s) => s.sectionKey === 'wishes');
    const rsvpSec = enabledSections.find((s) => s.sectionKey === 'rsvp');
    const orderedSections = enabledSections.map((s) => {
        const rawContent = { ...(s.contentJson ?? {}) };
        if (!allowPhotoDisplay) {
            delete rawContent.primary_photo;
            delete rawContent.secondary_photo;
        }
        return {
            sectionKey: s.sectionKey,
            title: s.title,
            isEnabled: s.isEnabled,
            sortOrder: s.sortOrder,
            contentJson: rawContent,
        };
    });
    if (!hasWishesRow && rsvpSec) {
        orderedSections.push({
            sectionKey: 'wishes',
            title: 'Ucapan & Doa',
            isEnabled: true,
            sortOrder: rsvpSec.sortOrder + 1,
            contentJson: { heading: 'Ucapan & Doa' },
        });
    }
    if (theme.sectionOrderJson && theme.sectionOrderJson.length > 0) {
        const orderMap = new Map(theme.sectionOrderJson.map((k, idx) => [k, idx]));
        orderedSections.sort(
            (a, b) => (orderMap.get(a.sectionKey) ?? 100 + a.sortOrder) - (orderMap.get(b.sectionKey) ?? 100 + b.sortOrder),
        );
    }

    const guestName = guestRow?.name ?? (input.toName && input.toName.trim() !== '' ? input.toName.trim() : null);

    return {
        id: inv.id,
        slug: inv.slug,
        title: inv.title,
        eventDate: inv.eventDate,
        eventTypeCode: eventType.code,
        eventTypeName: eventType.name,
        isCoupleEvent: eventType.code === 'wedding',
        theme: {
            name: theme.name,
            slug: theme.slug,
            styleToken: theme.styleToken,
            layoutStyle: theme.layoutStyle,
            openingVariant: theme.openingVariant,
            overlayVariant: theme.overlayVariant,
            slideBgMode: theme.slideBgMode,
            ribbonVariant: theme.ribbonVariant,
            coverLayout: theme.coverLayout,
            cardElevation: theme.cardElevation,
            animationVariant: theme.animationVariant,
            mapStyleVariant: theme.mapStyleVariant,
            navigationMode: theme.navigationMode || 'scroll',
            previewImagePath: theme.previewImagePath,
        },
        coverUrl,
        coverVideoUrl: allowVideoDisplay ? mediaUrl(inv.coverVideoPath) : null,
        audioUrl,
        youtubeVideoId,
        youtubeStartSeconds,
        slidePhotoPool,
        sections: orderedSections.map((s) => ({
            sectionKey: s.sectionKey,
            title: s.title,
            isEnabled: s.isEnabled,
            sortOrder: s.sortOrder,
            contentJson: s.contentJson ?? {},
        })),
        events: eventRows.map((e) => ({
            id: e.id,
            name: e.name,
            eventDate: e.eventDate,
            startTime: e.startTime,
            endTime: e.endTime,
            venueName: e.venueName,
            venueAddress: e.venueAddress,
            mapUrl: e.mapUrl,
            latitude: e.latitude !== null ? Number(e.latitude) : null,
            longitude: e.longitude !== null ? Number(e.longitude) : null,
        })),
        galleries: galleryViews,
        gifts: giftRows.map((g) => ({
            id: g.id,
            type: g.type,
            providerName: g.providerName,
            accountNumber: g.accountNumber,
            accountHolder: g.accountHolder,
            qrisImagePath: mediaUrl(g.qrisImagePath),
        })),
        wishes: wishRows.map((w) => {
            const bucket = reactionMap.get(w.id);
            return {
                id: w.id,
                senderName: w.senderName,
                message: w.message,
                createdAt: new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                }).format(w.createdAt),
                reactionCounts: bucket?.counts ?? {},
                activeEmojis: bucket?.active ?? [],
            };
        }),
        hasWished,
        guest: guestRow
            ? {
                  slugToken: guestRow.slugToken,
                  name: guestRow.name,
                  quota: guestRow.quota,
                  checkinToken: guestRow.checkinToken,
              }
            : null,
        guestName,
        isPreview: input.isPreview,
        isDemo: false,
        status: inv.status,
        showBranding: true,
        allowRsvp: true,
        allowDigitalGift: true,
        allowQrCheckin: true,
        siteName,
    };
}

export async function createDraftInvitation(input: {
    userId: number;
    title: string;
    slug: string;
    eventTypeId: number;
    themeId: number;
    eventDate: string | null;
}): Promise<number> {
    const etRows = await db.select().from(eventTypes).where(eq(eventTypes.id, input.eventTypeId)).limit(1);
    const eventType = etRows[0];
    if (!eventType) {
        throw new Error('Jenis acara tidak ditemukan.');
    }

    return db.transaction(async (tx) => {
        const [result] = await tx.insert(invitations).values({
            userId: input.userId,
            eventTypeId: input.eventTypeId,
            themeId: input.themeId,
            slug: input.slug,
            title: input.title.trim(),
            eventDate: input.eventDate || null,
            timezone: 'Asia/Jakarta',
            status: 'draft',
        });

        const invitationId = result.insertId;
        const defaultSections = eventType.defaultSectionsJson ?? [];

        const sectionPayloads = defaultSections.map((spec, index) => {
            let contentJson: Record<string, string> = {};
            if (spec.key === 'cover') {
                contentJson = {
                    heading: input.title.trim(),
                    subheading: '',
                    body: 'Dengan senang hati kami mengundang Anda hadir di acara kami.',
                };
            } else if (spec.key === 'hosts') {
                contentJson = {
                    heading: spec.title,
                    body: 'Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang kehadiran Bapak/Ibu/Saudara/i.',
                    primary_name: input.title.trim(),
                    primary_detail: '',
                    secondary_name: '',
                    secondary_detail: '',
                };
            } else if (spec.key === 'closing') {
                contentJson = {
                    heading: 'Terima Kasih',
                    body: 'Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
                };
            } else {
                contentJson = { heading: spec.title, body: '' };
            }

            return {
                invitationId,
                sectionKey: spec.key,
                title: spec.title,
                isEnabled: spec.enabled,
                sortOrder: index + 1,
                contentJson,
            };
        });

        if (sectionPayloads.length > 0) {
            await tx.insert(invitationSections).values(sectionPayloads);
        }

        return invitationId;
    });
}
