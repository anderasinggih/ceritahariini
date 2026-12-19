import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { photographers } from '@/db/schema';
import { isIndonesianPhone, slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { normalizeInstagramHandle, parseInstagramUrlList } from '@/lib/instagram';
import { deleteUploadedFile, saveOptimizedImage } from '@/lib/media';
import { recordActivity } from '@/lib/settings';

async function parsePhotographerForm(form: FormData, existingCover: string | null) {
    const name = String(form.get('name') || '').trim();
    const rawSlug = String(form.get('slug') || '').trim();
    const area = String(form.get('area') || '').trim();
    const specialty = String(form.get('specialty') || '').trim() || null;
    const priceStartLabel = String(form.get('priceStartLabel') || '').trim() || null;
    const bio = String(form.get('bio') || '').trim() || null;
    const whatsappRaw = String(form.get('whatsapp') || '').trim();
    const whatsapp = whatsappRaw !== '' ? whatsappRaw : null;
    const instagramHandle = normalizeInstagramHandle(String(form.get('instagramHandle') || ''));
    const embedRaw = String(form.get('instagramEmbedUrls') || '');
    const instagramEmbedUrls = parseInstagramUrlList(embedRaw, 6);
    const sortOrder = Math.max(0, Math.min(9999, parseInt(String(form.get('sortOrder') || '0'), 10) || 0));
    const isPublished = String(form.get('isPublished') || '1') !== '0';
    const clearCover = String(form.get('clearCover') || '') === '1';

    if (name.length < 2) {
        return { error: 'Nama fotografer minimal 2 karakter.' };
    }
    if (area.length < 2) {
        return { error: 'Area layanan wajib diisi.' };
    }
    if (whatsapp !== null && !isIndonesianPhone(whatsapp)) {
        return { error: 'Nomor WhatsApp harus berformat Indonesia 08... (10-15 digit).' };
    }

    const slug = slugify(rawSlug || name);
    if (slug.length < 2) {
        return { error: 'Slug fotografer tidak valid.' };
    }

    let coverImagePath = clearCover ? null : existingCover;
    const photo = form.get('cover');
    if (photo instanceof File && photo.size > 0) {
        if (!photo.type.startsWith('image/')) {
            return { error: 'File sampul harus berupa gambar.' };
        }
        const buf = Buffer.from(await photo.arrayBuffer());
        const nextPath = await saveOptimizedImage(buf, 'photographers', 1200, 82);
        if (existingCover && existingCover !== nextPath) {
            await deleteUploadedFile(existingCover);
        }
        coverImagePath = nextPath;
    } else if (clearCover && existingCover) {
        await deleteUploadedFile(existingCover);
    }

    return {
        data: {
            name: name.slice(0, 140),
            slug: slug.slice(0, 140),
            area: area.slice(0, 100),
            specialty: specialty ? specialty.slice(0, 120) : null,
            priceStartLabel: priceStartLabel ? priceStartLabel.slice(0, 80) : null,
            bio,
            whatsapp,
            instagramHandle,
            instagramEmbedUrls,
            coverImagePath,
            sortOrder,
            isPublished,
        },
    };
}

export async function GET() {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;

    const rows = await db
        .select()
        .from(photographers)
        .orderBy(asc(photographers.sortOrder), desc(photographers.id));
    return jsonOk({ photographers: rows });
}

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;

    const form = await request.formData().catch(() => null);
    if (!form) return jsonError('Form tidak valid.', 422);

    const parsed = await parsePhotographerForm(form, null);
    if ('error' in parsed) return jsonError(parsed.error || 'Data tidak valid.', 422);

    const existing = await db
        .select({ id: photographers.id })
        .from(photographers)
        .where(eq(photographers.slug, parsed.data.slug))
        .limit(1);
    if (existing.length > 0) {
        return jsonError('Slug fotografer sudah dipakai. Gunakan slug lain.', 422);
    }

    const [res] = await db.insert(photographers).values(parsed.data);

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'photographers',
        action: 'create',
        entityType: 'photographer',
        entityId: String(res.insertId),
        summary: `Menambah fotografer ${parsed.data.name} (${parsed.data.area})`,
    });

    return jsonOk({ ok: true, id: res.insertId }, 201);
}

export async function PUT(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;

    const form = await request.formData().catch(() => null);
    if (!form) return jsonError('Form tidak valid.', 422);

    const id = parseInt(String(form.get('id') || '0'), 10);
    if (id <= 0) return jsonError('ID fotografer tidak valid.', 422);

    const currentRows = await db.select().from(photographers).where(eq(photographers.id, id)).limit(1);
    const current = currentRows[0];
    if (!current) return jsonError('Data fotografer tidak ditemukan.', 404);

    const parsed = await parsePhotographerForm(form, current.coverImagePath);
    if ('error' in parsed) return jsonError(parsed.error || 'Data tidak valid.', 422);

    const clash = await db
        .select({ id: photographers.id })
        .from(photographers)
        .where(eq(photographers.slug, parsed.data.slug))
        .limit(1);
    if (clash[0] && clash[0].id !== id) {
        return jsonError('Slug fotografer sudah dipakai data lain.', 422);
    }

    await db.update(photographers).set(parsed.data).where(eq(photographers.id, id));

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'photographers',
        action: 'update',
        entityType: 'photographer',
        entityId: String(id),
        summary: `Memperbarui fotografer ${parsed.data.name} (${parsed.data.area})`,
    });

    return jsonOk({ ok: true });
}

export async function DELETE(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id') || '0', 10);
    if (id <= 0) return jsonError('ID fotografer tidak valid.', 422);

    const existing = await db.select().from(photographers).where(eq(photographers.id, id)).limit(1);
    if (!existing[0]) return jsonError('Data fotografer tidak ditemukan.', 404);

    await db.delete(photographers).where(eq(photographers.id, id));
    if (existing[0].coverImagePath) {
        await deleteUploadedFile(existing[0].coverImagePath);
    }

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'photographers',
        action: 'delete',
        entityType: 'photographer',
        entityId: String(id),
        summary: `Menghapus fotografer ${existing[0].name}`,
    });

    return jsonOk({ ok: true });
}
