import { and, eq, isNotNull, sql } from 'drizzle-orm';
import { db } from '@/db';
import { guests, invitations } from '@/db/schema';
import { formatShortTime } from '@/lib/format';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';

export async function POST(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const invRows = await db.select().from(invitations).where(eq(invitations.id, invId)).limit(1);
    const inv = invRows[0];
    if (!inv || (auth.user.role !== 'admin' && inv.userId !== auth.user.id)) {
        return jsonError('Undangan tidak ditemukan.', 404);
    }

    const body = await request.json().catch(() => null);
    const token = String(body?.checkin_token || '').trim().toUpperCase();
    if (!token) {
        return jsonOk({ status: 'error', message: 'Kode check-in wajib diisi.' }, 422);
    }

    const gRows = await db
        .select()
        .from(guests)
        .where(and(eq(guests.invitationId, inv.id), eq(guests.checkinToken, token)))
        .limit(1);
    const guest = gRows[0];
    if (!guest) {
        return jsonError('Kode check-in tamu tidak ditemukan.', 422);
    }

    const countCheckedIn = async () => {
        const [row] = await db
            .select({ total: sql<number>`count(*)` })
            .from(guests)
            .where(and(eq(guests.invitationId, inv.id), isNotNull(guests.checkedInAt)));
        return Number(row?.total ?? 0);
    };

    const guestPayload = (g: typeof guest, time: Date) => ({
        name: g.name,
        pax: g.rsvpStatus === 'attending' && g.attendingCount > 0 ? g.attendingCount : g.quota,
        time: formatShortTime(time),
    });

    if (guest.checkedInAt) {
        return jsonOk(
            {
                status: 'duplicate',
                message: `Tamu ${guest.name} sudah check-in pada ${formatShortTime(guest.checkedInAt)}.`,
                guest: guestPayload(guest, guest.checkedInAt),
                checked_in: await countCheckedIn(),
            },
            409,
        );
    }

    const now = new Date();
    await db.update(guests).set({ checkedInAt: now }).where(eq(guests.id, guest.id));

    return jsonOk({
        status: 'ok',
        message: `Check-in berhasil untuk ${guest.name}.`,
        guest: guestPayload(guest, now),
        checked_in: await countCheckedIn(),
    });
}
