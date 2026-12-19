import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, orders, users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { formatShortDate } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { AdminCrmClient, type CrmCustomerRow } from '@/components/admin/AdminCrmClient';

export const dynamic = 'force-dynamic';

export default async function AdminCrmPage() {
    const admin = await requireAdmin();
    const [badges, customerRows, invRows, orderRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(users).where(eq(users.role, 'customer')).orderBy(desc(users.id)),
        db.select({ userId: invitations.userId, status: invitations.status }).from(invitations),
        db.select({ userId: orders.userId, status: orders.status, totalAmount: orders.totalAmount }).from(orders),
    ]);

    const invStats = new Map<number, { total: number; active: number }>();
    for (const inv of invRows) {
        const cur = invStats.get(inv.userId) ?? { total: 0, active: 0 };
        cur.total += 1;
        if (inv.status === 'active') cur.active += 1;
        invStats.set(inv.userId, cur);
    }

    const orderStats = new Map<number, { count: number; spend: number }>();
    for (const ord of orderRows) {
        const cur = orderStats.get(ord.userId) ?? { count: 0, spend: 0 };
        cur.count += 1;
        if (ord.status === 'paid') cur.spend += ord.totalAmount;
        orderStats.set(ord.userId, cur);
    }

    const payload: CrmCustomerRow[] = customerRows.map((u) => {
        const is = invStats.get(u.id) ?? { total: 0, active: 0 };
        const os = orderStats.get(u.id) ?? { count: 0, spend: 0 };
        return {
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            crmStage: u.crmStage,
            crmNote: u.crmNote,
            isActive: u.isActive,
            invitationCount: is.total,
            activeInvitationCount: is.active,
            orderCount: os.count,
            totalSpend: os.spend,
            joinedAt: formatShortDate(u.createdAt),
        };
    });

    return (
        <DashboardShell
            title="CRM Pelanggan"
            area="admin"
            user={admin}
            unreadChatCount={badges.unreadChatCount}
            pendingPaymentsCount={badges.pendingPaymentsCount}
        >
            <AdminCrmClient customers={payload} />
        </DashboardShell>
    );
}
