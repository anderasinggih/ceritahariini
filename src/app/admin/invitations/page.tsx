import { headers } from 'next/headers';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { guests, invitations, themes, users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { formatDateId, formatDateTimeId, resolvePublicAppUrl } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { InvitationsManager } from '@/components/admin/CatalogManagers';

export const dynamic = 'force-dynamic';

export default async function AdminInvitationsPage() {
    const admin = await requireAdmin();
    const [badges, invRows, userRows, themeRows, guestRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(invitations).orderBy(desc(invitations.id)),
        db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone }).from(users),
        db.select({ id: themes.id, name: themes.name }).from(themes),
        db.select({ invitationId: guests.invitationId }).from(guests),
    ]);

    const appUrl = resolvePublicAppUrl(await headers());
    const userMap = new Map(userRows.map((u) => [u.id, u]));
    const themeMap = new Map(themeRows.map((t) => [t.id, t.name]));
    const guestCountMap = new Map<number, number>();
    for (const g of guestRows) {
        guestCountMap.set(g.invitationId, (guestCountMap.get(g.invitationId) ?? 0) + 1);
    }

    return (
        <DashboardShell title="Semua Undangan" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <InvitationsManager
                items={invRows.map((i) => {
                    const owner = userMap.get(i.userId);
                    return {
                        id: i.id,
                        title: i.title,
                        slug: i.slug,
                        shareUrl: `${appUrl}/${i.slug}`,
                        ownerName: owner?.name || 'Pelanggan',
                        ownerEmail: owner?.email || '',
                        ownerPhone: owner?.phone || null,
                        themeName: themeMap.get(i.themeId) || 'Tema',
                        eventDate: i.eventDate ? formatDateId(i.eventDate) : null,
                        expiresAt: i.expiresAt ? formatDateId(i.expiresAt) : null,
                        createdAt: formatDateTimeId(i.createdAt),
                        guestCount: guestCountMap.get(i.id) ?? 0,
                        status: i.status,
                    };
                })}
            />
        </DashboardShell>
    );
}
