import { z } from 'zod';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { testimonials } from '@/db/schema';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

const schema = z.object({
    authorName: z.string().trim().min(2).max(120),
    authorRole: z.string().trim().max(120).optional().or(z.literal('')),
    rating: z.number().int().min(1).max(5),
    message: z.string().trim().min(6).max(1000),
    isPublished: z.boolean().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    userId: z.number().int().positive().optional().nullable(),
    invitationId: z.number().int().positive().optional().nullable(),
});

export async function GET() {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;
    const rows = await db.select().from(testimonials).orderBy(desc(testimonials.id));
    return jsonOk({ testimonials: rows });
}

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) return auth.response;
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || 'Data tidak valid.', 422);

    const [res] = await db.insert(testimonials).values({
        authorName: parsed.data.authorName,
        authorRole: parsed.data.authorRole || null,
        rating: parsed.data.rating,
        message: parsed.data.message,
        isPublished: parsed.data.isPublished ?? false,
        sortOrder: parsed.data.sortOrder ?? 0,
        userId: parsed.data.userId ?? null,
        invitationId: parsed.data.invitationId ?? null,
    });

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'testimonials',
        action: 'create',
        entityType: 'testimonial',
        entityId: String(res.insertId),
        summary: `Menambah ulasan dari ${parsed.data.authorName}`,
    });

    return jsonOk({ ok: true, id: res.insertId }, 201);
}
