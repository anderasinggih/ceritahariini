import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

const crmSchema = z.object({
    crmStage: z.enum(['baru', 'prospek', 'aktif', 'prioritas', 'tidak_aktif']).optional(),
    crmNote: z.string().max(300).optional().nullable(),
});

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const { id } = await context.params;
    const targetId = parseInt(id, 10);
    const rows = await db.select().from(users).where(eq(users.id, targetId)).limit(1);
    const target = rows[0];
    if (!target) {
        return jsonError('Pelanggan tidak ditemukan.', 404);
    }

    const body = await request.json().catch(() => null);
    const parsed = crmSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError('Data CRM tidak valid.', 422);
    }

    const updates: Partial<typeof users.$inferInsert> = {};
    if (parsed.data.crmStage) {
        updates.crmStage = parsed.data.crmStage;
    }
    if (parsed.data.crmNote !== undefined) {
        updates.crmNote = parsed.data.crmNote ? parsed.data.crmNote.trim() : null;
    }

    if (Object.keys(updates).length > 0) {
        await db.update(users).set(updates).where(eq(users.id, targetId));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'crm',
            action: 'update',
            entityType: 'user',
            entityId: String(targetId),
            summary: `Memperbarui CRM ${target.name} (${updates.crmStage || target.crmStage})`,
        });
    }

    return jsonOk({ ok: true });
}
