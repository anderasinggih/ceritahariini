import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { testimonials } from '@/db/schema';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

const patchSchema = z.object({
    action: z.enum(['toggle_publish', 'update']).optional(),
    authorName: z.string().trim().min(2).max(120).optional(),
    authorRole: z.string().trim().max(120).optional().nullable(),
    rating: z.number().int().min(1).max(5).optional(),
    message: z.string().trim().min(6).max(1000).optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isPublished: z.boolean().optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;
    const { id } = await context.params;
    const itemId = parseInt(id, 10);
    const body = await request.json().catch(() => ({}));
    const parsed = patchSchema.safeParse(body ?? {});
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || 'Data tidak valid.', 422);

    const rows = await db.select().from(testimonials).where(eq(testimonials.id, itemId)).limit(1);
    const row = rows[0];
    if (!row) return jsonError('Ulasan tidak ditemukan.', 404);

    const action = parsed.data.action || 'update';
    if (action === 'toggle_publish') {
        await db.update(testimonials).set({ isPublished: !row.isPublished }).where(eq(testimonials.id, itemId));
        await recordActivity({ actorUserId: auth.user.id, module: 'testimonials', action: 'toggle_publish', entityType: 'testimonial', entityId: String(itemId), summary: `${!row.isPublished ? 'Menayangkan' : 'Menyembunyikan'} ulasan ${row.authorName}` });
        return jsonOk({ ok: true, isPublished: !row.isPublished });
    }

    await db.update(testimonials).set({
        authorName: parsed.data.authorName ?? row.authorName,
        authorRole: parsed.data.authorRole === undefined ? row.authorRole : (parsed.data.authorRole || null),
        rating: parsed.data.rating ?? row.rating,
        message: parsed.data.message ?? row.message,
        sortOrder: parsed.data.sortOrder ?? row.sortOrder,
        isPublished: parsed.data.isPublished ?? row.isPublished,
    }).where(eq(testimonials.id, itemId));

    await recordActivity({ actorUserId: auth.user.id, module: 'testimonials', action: 'update', entityType: 'testimonial', entityId: String(itemId), summary: `Memperbarui ulasan ${row.authorName}` });
    return jsonOk({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;
    const { id } = await context.params;
    const itemId = parseInt(id, 10);
    const rows = await db.select().from(testimonials).where(eq(testimonials.id, itemId)).limit(1);
    if (!rows[0]) return jsonError('Ulasan tidak ditemukan.', 404);
    await db.delete(testimonials).where(eq(testimonials.id, itemId));
    await recordActivity({ actorUserId: auth.user.id, module: 'testimonials', action: 'delete', entityType: 'testimonial', entityId: String(itemId), summary: `Menghapus ulasan ${rows[0].authorName}` });
    return jsonOk({ ok: true });
}
