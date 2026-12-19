import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, chatMessages } from '@/db/schema';
import { formatShortDate, formatShortTime } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';

export async function GET(
    _request: Request,
    context: { params: Promise<{ conversationId: string }> },
) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const { conversationId } = await context.params;
    const convId = parseInt(conversationId, 10);
    const convRows = await db.select().from(chatConversations).where(eq(chatConversations.id, convId)).limit(1);
    if (!convRows[0]) {
        return jsonError('Percakapan tidak ditemukan.', 404);
    }

    await db
        .update(chatMessages)
        .set({ readAt: new Date() })
        .where(and(eq(chatMessages.conversationId, convId), eq(chatMessages.senderRole, 'customer'), isNull(chatMessages.readAt)));
    if (convRows[0].adminUnreadCount > 0) {
        await db.update(chatConversations).set({ adminUnreadCount: 0 }).where(eq(chatConversations.id, convId));
    }

    const rows = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.conversationId, convId))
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

export async function POST(
    request: Request,
    context: { params: Promise<{ conversationId: string }> },
) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const { conversationId } = await context.params;
    const convId = parseInt(conversationId, 10);
    const convRows = await db.select().from(chatConversations).where(eq(chatConversations.id, convId)).limit(1);
    if (!convRows[0]) {
        return jsonError('Percakapan tidak ditemukan.', 404);
    }

    const body = await request.json().catch(() => null);
    const text = String(body?.body || '').trim();
    if (!text || text.length > 2000) {
        return jsonError('Balasan wajib diisi (maks 2000 karakter).', 422);
    }

    const now = new Date();
    const [res] = await db.insert(chatMessages).values({
        conversationId: convId,
        senderId: auth.user.id,
        senderRole: 'admin',
        body: text,
        createdAt: now,
    });

    await db
        .update(chatConversations)
        .set({
            lastMessageAt: now,
            customerUnreadCount: sql`${chatConversations.customerUnreadCount} + 1`,
        })
        .where(eq(chatConversations.id, convId));

    return jsonOk(
        {
            message: {
                id: res.insertId,
                sender_role: 'admin',
                body: text,
                read: false,
                time: formatShortTime(now),
                date: formatShortDate(now),
            },
        },
        201,
    );
}
