import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { invitations } from '@/db/schema';
import { isReservedSlug, slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';
import { createDraftInvitation } from '@/lib/invitations';

const createSchema = z.object({
    title: z.string().trim().min(2, 'Judul undangan minimal 2 karakter.').max(160),
    slug: z.string().trim().min(2, 'Alamat tautan minimal 2 karakter.').max(120),
    eventTypeId: z.coerce.number().int().positive(),
    themeId: z.coerce.number().int().positive(),
    eventDate: z.string().trim().optional().nullable(),
});

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Data undangan tidak valid.', 422);
    }

    const cleanSlug = slugify(parsed.data.slug);
    if (cleanSlug.length < 3 || isReservedSlug(cleanSlug)) {
        return jsonError('Alamat tautan tidak valid atau tidak boleh dipakai.', 422);
    }

    const exists = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.slug, cleanSlug)).limit(1);
    if (exists.length > 0) {
        return jsonError('Alamat tautan tersebut sudah dipakai undangan lain.', 422);
    }

    try {
        const id = await createDraftInvitation({
            userId: auth.user.id,
            title: parsed.data.title,
            slug: cleanSlug,
            eventTypeId: parsed.data.eventTypeId,
            themeId: parsed.data.themeId,
            eventDate: parsed.data.eventDate || null,
        });
        return jsonOk({ id, slug: cleanSlug }, 201);
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Gagal membuat undangan.', 422);
    }
}
