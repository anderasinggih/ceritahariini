import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, chatMessages, users } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { formatShortDate, formatShortTime } from '@/lib/format';
import { requireSetting } from '@/lib/settings';
import { FullscreenChat } from '@/components/chat/FullscreenChat';

export const dynamic = 'force-dynamic';

export default async function AdminChatPage() {
    await requireAdmin();
    const siteName = await requireSetting('site_name');

    const convRows = await db
        .select()
        .from(chatConversations)
        .orderBy(desc(chatConversations.lastMessageAt), desc(chatConversations.id));

    const userRows = await db.select().from(users);
    const userMap = new Map(userRows.map((u) => [u.id, u]));

    const allMessages = await db.select().from(chatMessages).orderBy(asc(chatMessages.createdAt));
    const latestByConv = new Map<number, string>();
    for (const m of allMessages) {
        latestByConv.set(m.conversationId, m.body);
    }

    const conversations = convRows.map((c) => {
        const u = userMap.get(c.userId);
        return {
            id: c.id,
            userName: u?.name || 'Pelanggan',
            userEmail: u?.email || '',
            userPhone: u?.phone || null,
            unreadCount: c.adminUnreadCount,
            lastTime: c.lastMessageAt ? formatShortTime(c.lastMessageAt) : '',
            lastBody: latestByConv.get(c.id) || 'Belum ada pesan',
        };
    });

    const firstId = conversations[0]?.id ?? null;
    const initialMessages = firstId
        ? allMessages
              .filter((m) => m.conversationId === firstId)
              .map((m) => ({
                  id: m.id,
                  sender_role: m.senderRole,
                  body: m.body,
                  read: m.readAt !== null,
                  time: formatShortTime(m.createdAt),
                  date: formatShortDate(m.createdAt),
              }))
        : [];

    return (
        <FullscreenChat
            mode="admin"
            siteName={siteName}
            conversations={conversations}
            activeConvId={firstId}
            initialMessages={initialMessages}
        />
    );
}
