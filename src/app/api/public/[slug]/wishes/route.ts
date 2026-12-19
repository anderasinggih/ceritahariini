import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { guests, invitations, wishes } from '@/db/schema';
import { getClientIp, jsonError, jsonOk } from '@/lib/http';
import { hashVisitor, isInvitationActive } from '@/lib/invitations';
import { ALLOWED_EMOJIS } from '@/lib/themes';

const wishSchema = z.object({
    guestToken: z.string().max(140).optional().nullable(),
    senderName: z.string().trim().min(1, 'Nama wajib diisi.').max(120),
    message: z.string().trim().min(3, 'Ucapan minimal 3 karakter.').max(800),
});

export async function POST(
    request: Request,
    context: { params: Promise<{ slug: string }> },
) {
    const { slug } = await context.params;
    const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
    const inv = invRows[0];
    if (!inv || !isInvitationActive(inv)) {
        return jsonError('Undangan tidak ditemukan atau tidak aktif.', 404);
    }

    const body = await request.json().catch(() => null);
    const parsed = wishSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Ucapan tidak valid.', 422);
    }

    const visitorHash = hashVisitor(getClientIp(request), request.headers.get('user-agent') || '');

    let guestId: number | null = null;
    if (parsed.data.guestToken) {
        const gRows = await db
            .select({ id: guests.id })
            .from(guests)
            .where(and(eq(guests.invitationId, inv.id), eq(guests.slugToken, parsed.data.guestToken.trim())))
            .limit(1);
        guestId = gRows[0]?.id ?? null;
    }

    const existing = guestId
        ? await db
              .select({ id: wishes.id })
              .from(wishes)
              .where(and(eq(wishes.invitationId, inv.id), eq(wishes.guestId, guestId)))
              .limit(1)
        : await db
              .select({ id: wishes.id })
              .from(wishes)
              .where(and(eq(wishes.invitationId, inv.id), eq(wishes.visitorHash, visitorHash)))
              .limit(1);

    if (existing.length > 0) {
        return jsonError('Setiap penerima undangan hanya dapat mengirim satu ucapan.', 409);
    }

    const [res] = await db.insert(wishes).values({
        invitationId: inv.id,
        guestId,
        visitorHash,
        senderName: parsed.data.senderName,
        message: parsed.data.message,
        isApproved: true,
    });

    const reactionCounts: Record<string, number> = {};
    for (const k of Object.keys(ALLOWED_EMOJIS)) {
        reactionCounts[k] = 0;
    }

    return jsonOk(
        {
            message: 'Ucapan Anda berhasil dikirim.',
            wish: {
                id: res.insertId,
                senderName: parsed.data.senderName,
                message: parsed.data.message,
                createdAt: 'Baru saja',
                reactionCounts,
                activeEmojis: [],
            },
        },
        201,
    );
}
