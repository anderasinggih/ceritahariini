import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { packages } from '@/db/schema';
import { slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

function parsePackageBody(body: Record<string, unknown>) {
    const name = String(body.name || '').trim();
    const code = slugify(String(body.code || name));
    const slug = slugify(String(body.slug || name));
    const tagline = String(body.tagline || '').trim();
    const price = parseInt(String(body.price ?? -1), 10);
    if (!name || !code || !tagline || !Number.isFinite(price) || price < 0) {
        throw new Error('Nama, kode, deskripsi singkat, dan harga paket wajib valid.');
    }

    return {
        code,
        name,
        slug,
        tagline,
        price,
        activeDays: body.activeDays !== '' && body.activeDays !== null && body.activeDays !== undefined ? parseInt(String(body.activeDays), 10) : null,
        maxGuests: body.maxGuests !== '' && body.maxGuests !== null && body.maxGuests !== undefined ? parseInt(String(body.maxGuests), 10) : null,
        maxGalleryPhotos: Math.max(0, parseInt(String(body.maxGalleryPhotos ?? 0), 10) || 0),
        allowCustomMusic: Boolean(body.allowCustomMusic),
        allowYoutubeMusic: Boolean(body.allowYoutubeMusic),
        allowCoverVideo: Boolean(body.allowCoverVideo),
        allowRsvp: Boolean(body.allowRsvp),
        allowDigitalGift: Boolean(body.allowDigitalGift),
        allowQrCheckin: Boolean(body.allowQrCheckin),
        removeBranding: Boolean(body.removeBranding),
        isFeatured: Boolean(body.isFeatured),
        isActive: body.isActive === undefined ? true : Boolean(body.isActive),
        sortOrder: parseInt(String(body.sortOrder ?? 0), 10) || 0,
    };
}

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
        return jsonError('Data paket tidak valid.', 422);
    }

    try {
        const data = parsePackageBody(body);
        const [res] = await db.insert(packages).values(data);
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'packages',
            action: 'create',
            entityType: 'package',
            entityId: String(res.insertId),
            summary: `Menambahkan paket ${data.name}`,
        });
        return jsonOk({ id: res.insertId }, 201);
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Gagal membuat paket.', 422);
    }
}

export async function PUT(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const id = parseInt(String(body?.id || 0), 10);
    if (!id || !body) {
        return jsonError('ID paket tidak valid.', 422);
    }

    try {
        const data = parsePackageBody(body);
        await db.update(packages).set(data).where(eq(packages.id, id));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'packages',
            action: 'update',
            entityType: 'package',
            entityId: String(id),
            summary: `Memperbarui paket ${data.name}`,
        });
        return jsonOk({ ok: true });
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Gagal memperbarui paket.', 422);
    }
}

export async function DELETE(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const id = parseInt(new URL(request.url).searchParams.get('id') || '0', 10);
    if (!id) {
        return jsonError('ID paket wajib diisi.', 422);
    }
    try {
        await db.delete(packages).where(eq(packages.id, id));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'packages',
            action: 'delete',
            entityType: 'package',
            entityId: String(id),
            summary: `Menghapus paket #${id}`,
        });
        return jsonOk({ ok: true });
    } catch {
        return jsonError('Paket masih dipakai oleh pesanan aktif.', 422);
    }
}
