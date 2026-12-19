import { notFound, redirect } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import {
    chatConversations,
    invitationEvents,
    invitationGalleries,
    invitationGifts,
    invitations,
    invitationSections,
    musicTracks,
    themes,
} from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { mediaUrl } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { InvitationEditorClient } from '@/components/customer/InvitationEditorClient';

export const dynamic = 'force-dynamic';

export default async function EditInvitationPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await requireUser();
    const { id } = await params;
    const invId = parseInt(id, 10);

    const invRows = await db.select().from(invitations).where(eq(invitations.id, invId)).limit(1);
    const inv = invRows[0];
    if (!inv) {
        notFound();
    }
    if (user.role !== 'admin' && inv.userId !== user.id) {
        redirect('/dashboard');
    }

    const [secRows, evRows, galRows, giftRows, themeRows, trackRows, convRows] = await Promise.all([
        db.select().from(invitationSections).where(eq(invitationSections.invitationId, inv.id)).orderBy(asc(invitationSections.sortOrder)),
        db.select().from(invitationEvents).where(eq(invitationEvents.invitationId, inv.id)).orderBy(asc(invitationEvents.sortOrder)),
        db.select().from(invitationGalleries).where(eq(invitationGalleries.invitationId, inv.id)).orderBy(asc(invitationGalleries.sortOrder)),
        db.select().from(invitationGifts).where(eq(invitationGifts.invitationId, inv.id)).orderBy(asc(invitationGifts.sortOrder)),
        db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.sortOrder)),
        db.select().from(musicTracks).where(eq(musicTracks.isActive, true)).orderBy(asc(musicTracks.sortOrder)),
        db.select().from(chatConversations).where(eq(chatConversations.userId, user.id)).limit(1),
    ]);

    const editorSections = secRows.map((s) => ({
        sectionKey: s.sectionKey,
        title: s.title,
        isEnabled: s.isEnabled,
        sortOrder: s.sortOrder,
        contentJson: s.contentJson ?? {},
    }));
    if (!editorSections.some((s) => s.sectionKey === 'wishes')) {
        const rsvpIdx = editorSections.findIndex((s) => s.sectionKey === 'rsvp');
        const wishesSpec = {
            sectionKey: 'wishes',
            title: 'Ucapan & Doa',
            isEnabled: true,
            sortOrder: rsvpIdx >= 0 ? editorSections[rsvpIdx].sortOrder + 1 : editorSections.length + 1,
            contentJson: { heading: 'Ucapan & Doa' },
        };
        if (rsvpIdx >= 0) {
            editorSections.splice(rsvpIdx + 1, 0, wishesSpec);
        } else {
            editorSections.push(wishesSpec);
        }
    }

    return (
        <DashboardShell title={`Editor | ${inv.title}`} area="customer" user={user} unreadChatCount={convRows[0]?.customerUnreadCount ?? 0}>
            <InvitationEditorClient
                invitation={{
                    id: inv.id,
                    title: inv.title,
                    slug: inv.slug,
                    themeId: inv.themeId,
                    eventDate: inv.eventDate,
                    coverUrl: mediaUrl(inv.coverImagePath),
                    ogCoverUrl: mediaUrl(inv.ogCoverPath),
                    coverVideoUrl: mediaUrl(inv.coverVideoPath),
                    musicTrackId: inv.musicTrackId,
                    youtubeMusicUrl: inv.youtubeMusicUrl,
                    youtubeMusicStartSeconds: inv.youtubeMusicStartSeconds,
                    status: inv.status,
                    maxGalleryPhotos: null,
                }}
                sections={editorSections}
                events={evRows.map((e) => ({
                    id: e.id,
                    name: e.name,
                    eventDate: e.eventDate,
                    startTime: e.startTime,
                    endTime: e.endTime,
                    venueName: e.venueName,
                    venueAddress: e.venueAddress,
                    mapUrl: e.mapUrl,
                }))}
                galleries={galRows.map((g) => ({
                    id: g.id,
                    imageUrl: mediaUrl(g.imagePath) || '',
                    caption: g.caption,
                }))}
                gifts={giftRows.map((g) => ({
                    id: g.id,
                    type: g.type,
                    providerName: g.providerName,
                    accountNumber: g.accountNumber,
                    accountHolder: g.accountHolder,
                }))}
                themes={themeRows.map((t) => ({ id: t.id, name: t.name, styleToken: t.styleToken, basePrice: t.basePrice }))}
                musicTracks={trackRows.map((m) => ({ id: m.id, title: m.title, artist: m.artist }))}
            />
        </DashboardShell>
    );
}
