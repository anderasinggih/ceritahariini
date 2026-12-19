import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, wishes, wishReactions } from '@/db/schema';
import { getClientIp, jsonError, jsonOk } from '@/lib/http';
import { hashVisitor, isInvitationActive } from '@/lib/invitations';
import { ALLOWED_EMOJIS } from '@/lib/themes';

export async function POST(
    request: Request,
    context: { params: Promise<{ slug: string; wishId: string }> },
) {
    const { slug, wishId } = await context.params;
    const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
    const inv = invRows[0];
    if (!inv || !isInvitationActive(inv)) {
        return jsonError('Undangan tidak ditemukan.', 404);
    }

    const wid = parseInt(wishId, 10);
    const wRows = await db
        .select()
        .from(wishes)
        .where(and(eq(wishes.id, wid), eq(wishes.invitationId, inv.id), eq(wishes.isApproved, true)))
        .limit(1);
    if (!wRows[0]) {
        return jsonError('Ucapan tidak ditemukan.', 404);
    }

    const body = await request.json().catch(() => null);
    const emoji = typeof body?.emoji === 'string' ? body.emoji : '';
    if (!(emoji in ALLOWED_EMOJIS)) {
        return jsonError('Reaksi tidak didukung.', 422);
    }

    const visitorHash = hashVisitor(getClientIp(request), request.headers.get('user-agent') || '');
    const existing = await db
        .select()
        .from(wishReactions)
        .where(and(eq(wishReactions.wishId, wid), eq(wishReactions.emoji, emoji), eq(wishReactions.visitorHash, visitorHash)))
        .limit(1);

    if (existing[0]) {
        await db.delete(wishReactions).where(eq(wishReactions.id, existing[0].id));
    } else {
        await db.insert(wishReactions).values({ wishId: wid, emoji, visitorHash });
    }

    const all = await db.select().from(wishReactions).where(eq(wishReactions.wishId, wid));
    const counts: Record<string, number> = {};
    for (const k of Object.keys(ALLOWED_EMOJIS)) {
        counts[k] = 0;
    }
    const active: string[] = [];
    for (const r of all) {
        if (r.emoji in counts) {
            counts[r.emoji] += 1;
        }
        if (r.visitorHash === visitorHash && !active.includes(r.emoji)) {
            active.push(r.emoji);
        }
    }

    return jsonOk({ counts, active });
}
