import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, orders, photographers } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { mediaUrl } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { AdminPhotographersClient } from '@/components/admin/AdminPhotographersClient';

export const dynamic = 'force-dynamic';

export default async function AdminPhotographersPage() {
    const admin = await requireAdmin();
    const [rows, convs, pendingOrders] = await Promise.all([
        db.select().from(photographers).orderBy(asc(photographers.sortOrder), desc(photographers.id)),
        db.select({ unread: chatConversations.adminUnreadCount }).from(chatConversations),
        db.select({ id: orders.id }).from(orders).where(eq(orders.status, 'pending_verification')),
    ]);
    const unreadChat = convs.reduce((sum, c) => sum + c.unread, 0);

    return (
        <DashboardShell
            title="Rekomendasi Fotografer"
            area="admin"
            user={admin}
            unreadChatCount={unreadChat}
            pendingPaymentsCount={pendingOrders.length}
        >
            <AdminPhotographersClient
                photographers={rows.map((p) => ({
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    area: p.area,
                    specialty: p.specialty || '',
                    priceStartLabel: p.priceStartLabel || '',
                    bio: p.bio || '',
                    whatsapp: p.whatsapp || '',
                    instagramHandle: p.instagramHandle || '',
                    instagramEmbedUrls: Array.isArray(p.instagramEmbedUrls) ? p.instagramEmbedUrls : [],
                    coverUrl: mediaUrl(p.coverImagePath),
                    sortOrder: p.sortOrder,
                    isPublished: p.isPublished,
                }))}
            />
        </DashboardShell>
    );
}
