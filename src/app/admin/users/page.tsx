import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { UsersManager } from '@/components/admin/CatalogManagers';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
    const admin = await requireAdmin();
    const [badges, rows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(users).orderBy(desc(users.id)),
    ]);

    return (
        <DashboardShell title="Pengguna" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <UsersManager items={rows} />
        </DashboardShell>
    );
}
