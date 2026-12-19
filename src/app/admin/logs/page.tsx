import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { activityLogs, users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { formatShortDate, formatShortTime } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { AdminLogsClient } from '@/components/admin/AdminLogsClient';

export const dynamic = 'force-dynamic';

export default async function AdminLogsPage() {
    const admin = await requireAdmin();
    const [badges, logs, userRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(activityLogs).orderBy(desc(activityLogs.id)).limit(150),
        db.select({ id: users.id, name: users.name }).from(users),
    ]);

    const userMap = new Map(userRows.map((u) => [u.id, u.name]));

    return (
        <DashboardShell
            title="Log Aktivitas"
            area="admin"
            user={admin}
            unreadChatCount={badges.unreadChatCount}
            pendingPaymentsCount={badges.pendingPaymentsCount}
        >
            <AdminLogsClient
                logs={logs.map((log) => ({
                    id: log.id,
                    module: log.module,
                    action: log.action,
                    entityType: log.entityType,
                    entityId: log.entityId,
                    summary: log.summary,
                    actorName: (log.actorUserId && userMap.get(log.actorUserId)) || 'Sistem',
                    timestamp: `${formatShortDate(log.createdAt)} ${formatShortTime(log.createdAt)}`,
                }))}
            />
        </DashboardShell>
    );
}
