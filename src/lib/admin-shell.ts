import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, orders } from '@/db/schema';

export async function getAdminShellBadges(): Promise<{
    unreadChatCount: number;
    pendingPaymentsCount: number;
}> {
    const [chatRow, payRow] = await Promise.all([
        db.select({ total: sql<number>`coalesce(sum(${chatConversations.adminUnreadCount}), 0)` }).from(chatConversations),
        db.select({ total: sql<number>`count(*)` }).from(orders).where(eq(orders.status, 'pending_verification')),
    ]);

    return {
        unreadChatCount: Number(chatRow[0]?.total ?? 0),
        pendingPaymentsCount: Number(payRow[0]?.total ?? 0),
    };
}
