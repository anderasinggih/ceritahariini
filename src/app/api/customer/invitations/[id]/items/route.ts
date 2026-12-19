import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import {
    invitationEvents,
    invitationGalleries,
    invitationGifts,
    invitations,
} from '@/db/schema';
import { parseMapCoordinates } from '@/lib/format';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';
import { deleteUploadedFile, saveOptimizedImage } from '@/lib/media';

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
    const { inv } = owned;

    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
        const form = await request.formData();
        const kind = String(form.get('kind') || '');

        if (kind === 'gallery') {
            const rawPhotos = [
                ...form.getAll('photos'),
                ...(form.get('photo') ? [form.get('photo')] : []),
            ].filter((item): item is File => item instanceof File && item.size > 0);

            if (rawPhotos.length === 0) {
                return jsonError('Pilih minimal satu file foto terlebih dahulu.', 422);
            }

            const caption = String(form.get('caption') || '').trim().slice(0, 180) || null;
            const uploaded: Array<{ id: number; imagePath: string; caption: string | null }> = [];
            for (const photo of rawPhotos) {
                const buf = Buffer.from(await photo.arrayBuffer());
                const savedPath = await saveOptimizedImage(buf, `invitations/${inv.id}/gallery`, 1400, 82);
                const [res] = await db.insert(invitationGalleries).values({
                    invitationId: inv.id,
                    imagePath: savedPath,
                    caption,
                });
                uploaded.push({ id: res.insertId, imagePath: '/uploads/' + savedPath, caption });
            }
            const first = uploaded[0];
            return jsonOk({ id: first.id, imagePath: first.imagePath, caption: first.caption, items: uploaded }, 201);
        }

        if (kind === 'gift') {
            const type = String(form.get('type') || 'bank') as 'bank' | 'ewallet' | 'qris' | 'address';
            const providerName = String(form.get('providerName') || '').trim();
            const accountNumber = String(form.get('accountNumber') || '').trim();
            const accountHolder = String(form.get('accountHolder') || '').trim();
            if (!providerName || !accountNumber || !accountHolder) {
                return jsonError('Lengkapi nama penyedia, nomor/alamat, dan atas nama.', 422);
            }
            let qrisImagePath: string | null = null;
            const qrisFile = form.get('qris_image');
            if (qrisFile instanceof File && qrisFile.size > 0) {
                const buf = Buffer.from(await qrisFile.arrayBuffer());
                qrisImagePath = await saveOptimizedImage(buf, `invitations/${inv.id}/gifts`, 900, 85);
            }
            const [res] = await db.insert(invitationGifts).values({
                invitationId: inv.id,
                type,
                providerName,
                accountNumber,
                accountHolder,
                qrisImagePath,
            });
            return jsonOk({ id: res.insertId }, 201);
        }

        return jsonError('Jenis item tidak dikenali.', 422);
    }

    const body = await request.json().catch(() => null);
    if (!body || body.kind !== 'event') {
        return jsonError('Payload item tidak valid.', 422);
    }

    const name = String(body.name || '').trim();
    const eventDate = String(body.eventDate || '').trim().slice(0, 10);
    const startTime = String(body.startTime || '').trim().slice(0, 16);
    const endTime = body.endTime ? String(body.endTime).trim().slice(0, 16) : null;
    const venueName = String(body.venueName || '').trim();
    const venueAddress = String(body.venueAddress || '').trim();
    const mapUrl = body.mapUrl ? String(body.mapUrl).trim().slice(0, 500) : null;

    if (!name || !eventDate || !startTime || !venueName || !venueAddress) {
        return jsonError('Nama acara, tanggal, jam mulai, tempat, dan alamat wajib diisi.', 422);
    }

    const coords = parseMapCoordinates(mapUrl);
    const [res] = await db.insert(invitationEvents).values({
        invitationId: inv.id,
        name,
        eventDate,
        startTime,
        endTime,
        venueName,
        venueAddress,
        mapUrl,
        latitude: coords ? String(coords.lat) : null,
        longitude: coords ? String(coords.lng) : null,
    });

    return jsonOk({ id: res.insertId }, 201);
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
    const kind = searchParams.get('kind');
    const itemId = parseInt(searchParams.get('itemId') || '0', 10);

    if (kind === 'event') {
        await db.delete(invitationEvents).where(and(eq(invitationEvents.id, itemId), eq(invitationEvents.invitationId, invId)));
        return jsonOk({ ok: true });
    }
    if (kind === 'gallery') {
        const rows = await db
            .select()
            .from(invitationGalleries)
            .where(and(eq(invitationGalleries.id, itemId), eq(invitationGalleries.invitationId, invId)))
            .limit(1);
        if (rows[0]) {
            await deleteUploadedFile(rows[0].imagePath);
            await db.delete(invitationGalleries).where(eq(invitationGalleries.id, itemId));
        }
        return jsonOk({ ok: true });
    }
    if (kind === 'gift') {
        const rows = await db
            .select()
            .from(invitationGifts)
            .where(and(eq(invitationGifts.id, itemId), eq(invitationGifts.invitationId, invId)))
            .limit(1);
        if (rows[0]) {
            await deleteUploadedFile(rows[0].qrisImagePath);
            await db.delete(invitationGifts).where(eq(invitationGifts.id, itemId));
        }
        return jsonOk({ ok: true });
    }

    return jsonError('Jenis item tidak valid.', 422);
}
