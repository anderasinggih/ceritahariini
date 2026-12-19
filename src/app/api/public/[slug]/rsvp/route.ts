import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { guests, invitations } from '@/db/schema';
import { slugify } from '@/lib/format';
import { jsonError, jsonOk } from '@/lib/http';
import { isInvitationActive } from '@/lib/invitations';

const rsvpSchema = z.object({
    guestToken: z.string().max(140).optional().nullable(),
    name: z.string().trim().min(1, 'Nama wajib diisi.').max(140),
    rsvpStatus: z.enum(['attending', 'declined']),
    attendingCount: z.coerce.number().int().min(0).max(20),
    rsvpSession: z.string().trim().max(80).optional().nullable(),
    rsvpNote: z.string().trim().max(300).optional().nullable(),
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
    const parsed = rsvpSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Data RSVP tidak valid.', 422);
    }

    const data = parsed.data;
    const count = data.rsvpStatus === 'attending' ? Math.max(1, data.attendingCount) : 0;

    let guestRow = null;
    if (data.guestToken && data.guestToken.trim() !== '') {
        const gRows = await db
            .select()
            .from(guests)
            .where(and(eq(guests.invitationId, inv.id), eq(guests.slugToken, data.guestToken.trim())))
            .limit(1);
        guestRow = gRows[0] ?? null;
    }

    if (guestRow) {
        await db
            .update(guests)
            .set({
                rsvpStatus: data.rsvpStatus,
                attendingCount: Math.min(count, guestRow.quota),
                rsvpSession: data.rsvpSession || null,
                rsvpNote: data.rsvpNote || null,
                rsvpAt: new Date(),
            })
            .where(eq(guests.id, guestRow.id));

        return jsonOk({
            message: 'Terima kasih, konfirmasi kehadiran Anda sudah tercatat.',
            checkinToken: guestRow.checkinToken,
            guestToken: guestRow.slugToken,
        });
    }

    const baseSlug = slugify(data.name) || 'tamu';
    const slugToken = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    const checkinToken = crypto.randomBytes(6).toString('hex').toUpperCase();

    await db.insert(guests).values({
        invitationId: inv.id,
        name: data.name,
        slugToken,
        quota: Math.max(1, count),
        rsvpStatus: data.rsvpStatus,
        attendingCount: count,
        rsvpSession: data.rsvpSession || null,
        rsvpNote: data.rsvpNote || null,
        rsvpAt: new Date(),
        checkinToken,
    });

    return jsonOk(
        {
            message: 'Terima kasih, konfirmasi kehadiran Anda sudah tercatat.',
            checkinToken,
            guestToken: slugToken,
        },
        201,
    );
}
