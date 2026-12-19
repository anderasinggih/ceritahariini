import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, testimonials, users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { TestimonialsManager } from '@/components/admin/TestimonialsManager';

export const dynamic = 'force-dynamic';

export default async function AdminTestimonialsPage() {
    const admin = await requireAdmin();
    const [badges, rows, userRows, invRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(testimonials).orderBy(desc(testimonials.id)),
        db.select({ id: users.id, name: users.name }).from(users).where(eq(users.role, 'customer')),
        db.select({ id: invitations.id, title: invitations.title, userId: invitations.userId }).from(invitations).orderBy(desc(invitations.id)),
    ]);

    return (
        <DashboardShell
            title="Ulasan Pelanggan"
            area="admin"
            user={admin}
            unreadChatCount={badges.unreadChatCount}
            pendingPaymentsCount={badges.pendingPaymentsCount}
        >
            <TestimonialsManager
                items={rows.map((r) => ({
                    id: r.id,
                    userId: r.userId,
                    invitationId: r.invitationId,
                    authorName: r.authorName,
                    authorRole: r.authorRole,
                    rating: r.rating,
                    message: r.message,
                    isPublished: r.isPublished,
                    sortOrder: r.sortOrder,
                }))}
                customers={userRows}
                invitations={invRows}
            />
        </DashboardShell>
    );
}
