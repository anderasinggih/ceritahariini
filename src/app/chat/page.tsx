import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, chatMessages } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { formatShortDate, formatShortTime } from '@/lib/format';
import { requireSetting } from '@/lib/settings';
import { FullscreenChat } from '@/components/chat/FullscreenChat';

export const dynamic = 'force-dynamic';

export default async function CustomerChatPage() {
    const user = await requireUser();
    const siteName = await requireSetting('site_name');

    const convRows = await db.select().from(chatConversations).where(eq(chatConversations.userId, user.id)).limit(1);
    const conv = convRows[0];
    const msgRows = conv
        ? await db.select().from(chatMessages).where(eq(chatMessages.conversationId, conv.id)).orderBy(asc(chatMessages.createdAt))
        : [];

    return (
        <FullscreenChat
            mode="customer"
            siteName={siteName}
            initialMessages={msgRows.map((m) => ({
                id: m.id,
                sender_role: m.senderRole,
                body: m.body,
                read: m.readAt !== null,
                time: formatShortTime(m.createdAt),
                date: formatShortDate(m.createdAt),
            }))}
        />
    );
}
