import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { themes } from '@/db/schema';
import { slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { deleteUploadedFile, saveOptimizedImage } from '@/lib/media';
import { recordActivity } from '@/lib/settings';
import { LAYOUT_STYLES, NAVIGATION_MODES, THEME_STYLE_TOKENS } from '@/lib/themes';

function parseNumber(value: FormDataEntryValue | null, fallback: number): number {
    const n = Number(String(value ?? '').trim());
    if (!Number.isFinite(n) || n < 0) return fallback;
    return Math.round(n);
}

function parseOptionalNumber(value: FormDataEntryValue | null): number | null {
    const raw = String(value ?? '').trim();
    if (!raw) return null;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(n);
}

function parseSectionOrder(value: FormDataEntryValue | null): string[] | null {
    const raw = String(value ?? '').trim();
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return null;
        return parsed.map((item) => String(item).trim()).filter(Boolean);
    } catch {
        return null;
    }
}

async function parseThemeForm(form: FormData, existingPreview: string | null = null, existingSectionOrder: string[] | null = null) {
    const name = String(form.get('name') || '').trim();
    const code = slugify(String(form.get('code') || name));
    const slug = slugify(String(form.get('slug') || name));
    const styleToken = String(form.get('style_token') || 'theme-crimson-ribbon');
    const layoutStyle = String(form.get('layout_style') || 'editorial');

    if (!name || !code) {
        throw new Error('Nama tema wajib diisi.');
    }
    if (!(styleToken in THEME_STYLE_TOKENS)) {
        throw new Error('Token gaya tema tidak valid.');
    }
    if (!(layoutStyle in LAYOUT_STYLES)) {
        throw new Error('Tata letak tema tidak valid.');
    }

    let previewImagePath = existingPreview;
    const previewFile = form.get('preview_image');
    if (previewFile instanceof File && previewFile.size > 0) {
        const buf = Buffer.from(await previewFile.arrayBuffer());
        previewImagePath = await saveOptimizedImage(buf, 'themes/previews', 1200, 84);
        await deleteUploadedFile(existingPreview);
    }

    const eventTypeRaw = String(form.get('event_type_id') || '').trim();
    const parsedSectionOrder = form.has('section_order_json')
        ? parseSectionOrder(form.get('section_order_json'))
        : existingSectionOrder;

    return {
        code,
        name,
        slug,
        eventTypeId: eventTypeRaw ? parseInt(eventTypeRaw, 10) : null,
        previewImagePath,
        styleToken,
        layoutStyle,
        openingVariant: String(form.get('opening_variant') || 'envelope'),
        overlayVariant: String(form.get('overlay_variant') || 'none'),
        sectionOrderJson: parsedSectionOrder,
        slideBgMode: String(form.get('slide_bg_mode') || 'photo_alternate'),
        ribbonVariant: String(form.get('ribbon_variant') || 'none'),
        coverLayout: String(form.get('cover_layout') || 'full_bleed'),
        cardElevation: String(form.get('card_elevation') || 'soft'),
        animationVariant: String(form.get('animation_variant') || 'fade_up'),
        mapStyleVariant: String(form.get('map_style_variant') || 'crimson'),
        navigationMode: String(form.get('navigation_mode') || 'scroll') in NAVIGATION_MODES ? String(form.get('navigation_mode') || 'scroll') : 'scroll',
        basePrice: parseNumber(form.get('base_price'), 0),
        strikePrice: null,
        photoPrice: parseNumber(form.get('photo_price'), 0),
        videoPrice: parseNumber(form.get('video_price'), 0),
        isActive: form.get('is_active') !== '0',
        sortOrder: parseInt(String(form.get('sort_order') || '20'), 10) || 20,
    };
}

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    try {
        const form = await request.formData();
        const data = await parseThemeForm(form);
        const [res] = await db.insert(themes).values(data);
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'themes',
            action: 'create',
            entityType: 'theme',
            entityId: String(res.insertId),
            summary: `Menambahkan tema ${data.name}`,
        });
        return jsonOk({ id: res.insertId }, 201);
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Gagal menyimpan tema.', 422);
    }
}

export async function PUT(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    try {
        const form = await request.formData();
        const id = parseInt(String(form.get('id') || '0'), 10);
        const existing = await db.select().from(themes).where(eq(themes.id, id)).limit(1);
        if (!existing[0]) {
            return jsonError('Tema tidak ditemukan.', 404);
        }
        const data = await parseThemeForm(form, existing[0].previewImagePath, existing[0].sectionOrderJson);
        await db.update(themes).set(data).where(eq(themes.id, id));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'themes',
            action: 'update',
            entityType: 'theme',
            entityId: String(id),
            summary: `Memperbarui tema ${data.name}`,
        });
        return jsonOk({ ok: true });
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Gagal memperbarui tema.', 422);
    }
}

export async function PATCH(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const id = parseInt(String(body?.id || 0), 10);
    if (!id || !body) {
        return jsonError('ID tema tidak valid.', 422);
    }

    const hasNavigationMode = typeof body.navigationMode === 'string';
    const navigationMode = hasNavigationMode && body.navigationMode in NAVIGATION_MODES ? body.navigationMode : undefined;

    if (hasNavigationMode && navigationMode && body.basePrice === undefined) {
        await db.update(themes).set({ navigationMode }).where(eq(themes.id, id));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'themes',
            action: 'update_mode',
            entityType: 'theme',
            entityId: String(id),
            summary: `Mengubah mode tampilan tema #${id} menjadi ${navigationMode === 'book' ? 'Buku 3D' : 'Scroll'}`,
        });
        return jsonOk({ ok: true, navigationMode });
    }

    const basePrice = Math.max(0, Math.round(Number(body.basePrice ?? 0) || 0));
    const strikeRaw = body.strikePrice !== '' && body.strikePrice !== null && body.strikePrice !== undefined ? Number(body.strikePrice) : null;
    const strikePrice = strikeRaw !== null && Number.isFinite(strikeRaw) && strikeRaw > 0 ? Math.round(strikeRaw) : null;
    const photoPrice = Math.max(0, Math.round(Number(body.photoPrice ?? 0) || 0));
    const videoPrice = Math.max(0, Math.round(Number(body.videoPrice ?? 0) || 0));

    await db
        .update(themes)
        .set({ basePrice, strikePrice, photoPrice, videoPrice, ...(navigationMode ? { navigationMode } : {}) })
        .where(eq(themes.id, id));

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'themes',
        action: 'update_price',
        entityType: 'theme',
        entityId: String(id),
        summary: `Memperbarui harga tema #${id} (dasar Rp ${basePrice.toLocaleString('id-ID')})`,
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
        return jsonError('ID tema tidak valid.', 422);
    }
    try {
        const existing = await db.select().from(themes).where(eq(themes.id, id)).limit(1);
        await db.delete(themes).where(eq(themes.id, id));
        await deleteUploadedFile(existing[0]?.previewImagePath);
        return jsonOk({ ok: true });
    } catch {
        return jsonError('Tema masih digunakan oleh undangan.', 422);
    }
}
