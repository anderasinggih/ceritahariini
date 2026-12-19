import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { EventTypesManager } from '@/components/admin/CatalogManagers';

export const dynamic = 'force-dynamic';

export default async function AdminEventTypesPage() {
    const admin = await requireAdmin();
    const [badges, rows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(eventTypes).orderBy(asc(eventTypes.sortOrder)),
    ]);

    return (
        <DashboardShell title="Jenis Acara" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <EventTypesManager items={rows} />
        </DashboardShell>
    );
}
