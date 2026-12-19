import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, type DefaultSectionSpec } from '@/db/schema';
import { slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

const DEFAULT_SECTIONS: DefaultSectionSpec[] = [
    { key: 'cover', title: 'Sampul', enabled: true },
    { key: 'quote', title: 'Pembuka', enabled: true },
    { key: 'hosts', title: 'Tuan Rumah', enabled: true },
    { key: 'events', title: 'Jadwal Acara', enabled: true },
    { key: 'gallery', title: 'Galeri Foto', enabled: true },
    { key: 'rsvp', title: 'Konfirmasi & Ucapan', enabled: true },
    { key: 'closing', title: 'Penutup', enabled: true },
];

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const name = String(body?.name || '').trim();
    const code = slugify(String(body?.code || name));
    const slug = slugify(String(body?.slug || name));
    const description = body?.description ? String(body.description).trim() : null;
    const sortOrder = parseInt(String(body?.sortOrder ?? 10), 10) || 10;

    if (!name || !code) {
        return jsonError('Nama jenis acara wajib diisi.', 422);
    }

    try {
        const [res] = await db.insert(eventTypes).values({
            code,
            name,
            slug,
            description,
            defaultSectionsJson: DEFAULT_SECTIONS,
            isActive: true,
            sortOrder,
        });
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'event_types',
            action: 'create',
            entityType: 'event_type',
            entityId: String(res.insertId),
            summary: `Menambahkan jenis acara ${name}`,
        });
        return jsonOk({ id: res.insertId }, 201);
    } catch {
        return jsonError('Kode atau slug jenis acara sudah ada.', 422);
    }
}

export async function PUT(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const id = parseInt(String(body?.id || 0), 10);
    const name = String(body?.name || '').trim();
    if (!id || !name) {
        return jsonError('Data jenis acara tidak lengkap.', 422);
    }

    await db
        .update(eventTypes)
        .set({
            name,
            description: body?.description ? String(body.description).trim() : null,
            isActive: body?.isActive === undefined ? true : Boolean(body.isActive),
            sortOrder: parseInt(String(body?.sortOrder ?? 0), 10) || 0,
        })
        .where(eq(eventTypes.id, id));

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'event_types',
        action: 'update',
        entityType: 'event_type',
        entityId: String(id),
        summary: `Memperbarui jenis acara ${name}`,
    });

    return jsonOk({ ok: true });
}

export async function DELETE(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const id = parseInt(new URL(request.url).searchParams.get('id') || '0', 10);
    if (!id) {
        return jsonError('ID jenis acara tidak valid.', 422);
    }
    try {
        await db.delete(eventTypes).where(eq(eventTypes.id, id));
        return jsonOk({ ok: true });
    } catch {
        return jsonError('Jenis acara masih digunakan oleh undangan.', 422);
    }
}
