import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, guests, invitations, wishes } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { formatDateId, formatShortDate, formatShortTime, resolvePublicAppUrl } from '@/lib/format';
import { requireSetting } from '@/lib/settings';
import { buildGuestWhatsappUrl, renderWaMessage } from '@/lib/wa-template';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { GuestStudioClient } from '@/components/customer/GuestStudioClient';

export const dynamic = 'force-dynamic';

export default async function GuestsPage({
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

    const [guestRows, wishRows, waTemplate, convRows] = await Promise.all([
        db.select().from(guests).where(eq(guests.invitationId, inv.id)).orderBy(desc(guests.id)),
        db.select().from(wishes).where(eq(wishes.invitationId, inv.id)).orderBy(desc(wishes.createdAt)),
        requireSetting('wa_share_template'),
        db.select().from(chatConversations).where(eq(chatConversations.userId, user.id)).limit(1),
    ]);

    const appUrl = resolvePublicAppUrl(await headers());
    const eventDateLabel = formatDateId(inv.eventDate);
    const mappedGuests = guestRows.map((g) => {
        const shareUrl = `${appUrl}/${inv.slug}?to=${encodeURIComponent(g.name)}&g=${encodeURIComponent(g.slugToken)}`;
        const msg = renderWaMessage(waTemplate, {
            guestName: g.name,
            eventTitle: inv.title,
            eventDateLabel,
            invitationUrl: shareUrl,
        });
        return {
            id: g.id,
            name: g.name,
            phone: g.phone,
            quota: g.quota,
            rsvpStatus: g.rsvpStatus,
            attendingCount: g.attendingCount,
            rsvpSession: g.rsvpSession,
            rsvpNote: g.rsvpNote,
            checkinToken: g.checkinToken,
            checkedInTime: g.checkedInAt ? formatShortTime(g.checkedInAt) : null,
            waSentLabel: g.waSentAt ? `${formatShortDate(g.waSentAt)}, ${formatShortTime(g.waSentAt)}` : null,
            shareUrl,
            whatsappUrl: buildGuestWhatsappUrl(g.phone, msg),
        };
    });

    const summary = {
        total: guestRows.length,
        attending: guestRows.filter((g) => g.rsvpStatus === 'attending').length,
        declined: guestRows.filter((g) => g.rsvpStatus === 'declined').length,
        checkedIn: guestRows.filter((g) => g.checkedInAt !== null).length,
        totalPax: guestRows.filter((g) => g.rsvpStatus === 'attending').reduce((s, g) => s + g.attendingCount, 0),
    };

    return (
        <DashboardShell title={`Tamu & QR | ${inv.title}`} area="customer" user={user} unreadChatCount={convRows[0]?.customerUnreadCount ?? 0}>
            <GuestStudioClient
                invitationId={inv.id}
                eventTitle={inv.title}
                eventDateLabel={eventDateLabel}
                defaultWaTemplate={waTemplate}
                canCheckIn={true}
                summary={summary}
                guests={mappedGuests}
                wishes={wishRows.map((w) => ({
                    id: w.id,
                    senderName: w.senderName,
                    message: w.message,
                    isApproved: w.isApproved,
                }))}
            />
        </DashboardShell>
    );
}
