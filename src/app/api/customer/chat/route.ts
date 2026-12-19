import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, chatMessages } from '@/db/schema';
import { formatShortDate, formatShortTime } from '@/lib/format';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';

async function getOrCreateConversation(userId: number) {
    const existing = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.userId, userId))
        .limit(1);
    if (existing[0]) {
        return existing[0];
    }
    const [res] = await db.insert(chatConversations).values({
        userId,
        adminUnreadCount: 0,
        customerUnreadCount: 0,
    });
    const rows = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.id, res.insertId))
        .limit(1);
    return rows[0];
}

export async function GET() {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const conv = await getOrCreateConversation(auth.user.id);
    await db
        .update(chatMessages)
        .set({ readAt: new Date() })
        .where(and(eq(chatMessages.conversationId, conv.id), eq(chatMessages.senderRole, 'admin'), isNull(chatMessages.readAt)));
    if (conv.customerUnreadCount > 0) {
        await db.update(chatConversations).set({ customerUnreadCount: 0 }).where(eq(chatConversations.id, conv.id));
    }

    const rows = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.conversationId, conv.id))
        .orderBy(asc(chatMessages.createdAt));

    return jsonOk({
        messages: rows.map((m) => ({
            id: m.id,
            sender_role: m.senderRole,
            body: m.body,
            read: m.readAt !== null,
            time: formatShortTime(m.createdAt),
            date: formatShortDate(m.createdAt),
        })),
    });
}

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const text = String(body?.body || '').trim();
    if (!text || text.length > 2000) {
        return jsonError('Pesan wajib diisi (maks 2000 karakter).', 422);
    }

    const conv = await getOrCreateConversation(auth.user.id);
    const now = new Date();
    const [res] = await db.insert(chatMessages).values({
        conversationId: conv.id,
        senderId: auth.user.id,
        senderRole: 'customer',
        body: text,
        createdAt: now,
    });

    await db
        .update(chatConversations)
        .set({
            lastMessageAt: now,
            adminUnreadCount: sql`${chatConversations.adminUnreadCount} + 1`,
        })
        .where(eq(chatConversations.id, conv.id));

    return jsonOk(
        {
            message: {
                id: res.insertId,
                sender_role: 'customer',
                body: text,
                read: false,
                time: formatShortTime(now),
                date: formatShortDate(now),
            },
        },
        201,
    );
}
