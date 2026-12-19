import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { guests, invitations, wishes } from '@/db/schema';
import { escapeCsvCell, isIndonesianPhone, slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';

async function checkOwnership(invitationId: number, userId: number, isAdmin: boolean) {
    const rows = await db.select().from(invitations).where(eq(invitations.id, invitationId)).limit(1);
    const inv = rows[0];
    if (!inv) {
        return { error: jsonError('Undangan tidak ditemukan.', 404) };
    }
    if (!isAdmin && inv.userId !== userId) {
        return { error: jsonError('Akses ditolak.', 403) };
    }
    return { inv };
}

export async function GET(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }
    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const owned = await checkOwnership(invId, auth.user.id, auth.user.role === 'admin');
    if ('error' in owned) {
        return owned.error;
    }

    const rows = await db
        .select()
        .from(guests)
        .where(eq(guests.invitationId, invId))
        .orderBy(desc(guests.id));

    const { searchParams } = new URL(request.url);
    if (searchParams.get('export') === 'csv') {
        const header = ['Nama', 'WhatsApp', 'Kuota', 'Status RSVP', 'Jumlah Hadir', 'Sesi', 'Catatan', 'Kode Check-in', 'Waktu Check-in'];
        const lines = [
            header.join(','),
            ...rows.map((g) =>
                [
                    g.name,
                    g.phone || '',
                    g.quota,
                    g.rsvpStatus,
                    g.attendingCount,
                    g.rsvpSession || '',
                    g.rsvpNote || '',
                    g.checkinToken,
                    g.checkedInAt ? g.checkedInAt.toISOString() : '',
                ]
                    .map(escapeCsvCell)
                    .join(','),
            ),
        ];

        return new NextResponse(lines.join('\n'), {
            status: 200,
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="rsvp-${owned.inv.slug}.csv"`,
            },
        });
    }

    return jsonOk({ guests: rows });
}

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
    const owned = await checkOwnership(invId, auth.user.id, auth.user.role === 'admin');
    if ('error' in owned) {
        return owned.error;
    }

    const body = await request.json().catch(() => null);
    const name = String(body?.name || '').trim();
    const phone = body?.phone ? String(body.phone).trim() : null;
    const groupLabel = body?.groupLabel ? String(body.groupLabel).trim().slice(0, 80) : null;
    const quota = Math.max(1, Math.min(20, parseInt(String(body?.quota || 2), 10) || 2));

    if (!name) {
        return jsonError('Nama tamu wajib diisi.', 422);
    }
    if (phone && !isIndonesianPhone(phone)) {
        return jsonError('Nomor WhatsApp tamu harus berformat 08... (10-15 digit).', 422);
    }

    const baseSlug = slugify(name) || 'tamu';
    let slugToken = baseSlug;
    let counter = 2;
    while (
        (
            await db
                .select({ id: guests.id })
                .from(guests)
                .where(and(eq(guests.invitationId, invId), eq(guests.slugToken, slugToken)))
                .limit(1)
        ).length > 0
    ) {
        slugToken = `${baseSlug}-${counter}`;
        counter += 1;
    }

    const checkinToken = crypto.randomBytes(6).toString('hex').toUpperCase();
    const [res] = await db.insert(guests).values({
        invitationId: invId,
        name,
        slugToken,
        phone,
        groupLabel,
        quota,
        rsvpStatus: 'pending',
        attendingCount: 0,
        checkinToken,
    });

    return jsonOk({ id: res.insertId, slugToken, checkinToken }, 201);
}

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }
    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const owned = await checkOwnership(invId, auth.user.id, auth.user.role === 'admin');
    if ('error' in owned) {
        return owned.error;
    }

    const body = await request.json().catch(() => null);
    const guestId = parseInt(String(body?.guestId || 0), 10);
    if (guestId > 0 && typeof body?.waSent === 'boolean') {
        const gRows = await db
            .select({ id: guests.id })
            .from(guests)
            .where(and(eq(guests.id, guestId), eq(guests.invitationId, invId)))
            .limit(1);
        if (!gRows[0]) {
            return jsonError('Tamu tidak ditemukan.', 404);
        }
        const nextSentAt = body.waSent ? new Date() : null;
        await db.update(guests).set({ waSentAt: nextSentAt }).where(eq(guests.id, guestId));
        return jsonOk({ ok: true, waSentAt: nextSentAt ? nextSentAt.toISOString() : null });
    }

    const wishId = parseInt(String(body?.wishId || 0), 10);
    const wRows = await db
        .select()
        .from(wishes)
        .where(and(eq(wishes.id, wishId), eq(wishes.invitationId, invId)))
        .limit(1);
    if (!wRows[0]) {
        return jsonError('Ucapan tidak ditemukan.', 404);
    }

    await db.update(wishes).set({ isApproved: !wRows[0].isApproved }).where(eq(wishes.id, wishId));
    return jsonOk({ ok: true, isApproved: !wRows[0].isApproved });
}

export async function DELETE(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }
    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const owned = await checkOwnership(invId, auth.user.id, auth.user.role === 'admin');
    if ('error' in owned) {
        return owned.error;
    }

    const { searchParams } = new URL(request.url);
    const kind = searchParams.get('kind') || 'guest';
    const itemId = parseInt(searchParams.get('itemId') || '0', 10);

    if (kind === 'wish') {
        await db.delete(wishes).where(and(eq(wishes.id, itemId), eq(wishes.invitationId, invId)));
        return jsonOk({ ok: true });
    }

    await db.delete(guests).where(and(eq(guests.id, itemId), eq(guests.invitationId, invId)));
    return jsonOk({ ok: true });
}
