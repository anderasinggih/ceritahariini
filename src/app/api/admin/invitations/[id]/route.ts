import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { invitations } from '@/db/schema';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { optionalSetting, recordActivity } from '@/lib/settings';

const ALLOWED_STATUSES = ['draft', 'pending_payment', 'active', 'expired', 'suspended'] as const;

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const body = await request.json().catch(() => null);
    const status = String(body?.status || '') as (typeof ALLOWED_STATUSES)[number];
    if (!ALLOWED_STATUSES.includes(status)) {
        return jsonError('Status undangan tidak valid.', 422);
    }

    const rows = await db.select().from(invitations).where(eq(invitations.id, invId)).limit(1);
    const existing = rows[0];
    if (!existing) {
        return jsonError('Undangan tidak ditemukan.', 404);
    }

    const updates: Partial<typeof invitations.$inferInsert> = { status };
    if (status === 'active') {
        const now = new Date();
        updates.publishedAt = existing.publishedAt ?? now;
        if (!existing.expiresAt || existing.expiresAt.getTime() < now.getTime()) {
            const activeDaysRaw = await optionalSetting('invitation_active_days');
            const activeDays = activeDaysRaw !== null && activeDaysRaw !== '' ? parseInt(activeDaysRaw, 10) : 365;
            if (Number.isFinite(activeDays) && activeDays > 0) {
                updates.expiresAt = new Date(now.getTime() + activeDays * 24 * 60 * 60 * 1000);
            }
        }
    }

    await db.update(invitations).set(updates).where(eq(invitations.id, invId));
    await recordActivity({
        actorUserId: auth.user.id,
        module: 'invitations',
        action: 'update_status',
        entityType: 'invitation',
        entityId: String(invId),
        summary: `Mengubah status undangan #${invId} (${existing.title}) menjadi ${status}`,
    });

    return jsonOk({ ok: true, status });
}

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const rows = await db.select({ id: invitations.id, title: invitations.title }).from(invitations).where(eq(invitations.id, invId)).limit(1);
    const existing = rows[0];
    if (!existing) {
        return jsonError('Undangan tidak ditemukan.', 404);
    }

    await db.delete(invitations).where(eq(invitations.id, invId));
    await recordActivity({
        actorUserId: auth.user.id,
        module: 'invitations',
        action: 'delete',
        entityType: 'invitation',
        entityId: String(invId),
        summary: `Menghapus undangan #${invId} (${existing.title})`,
    });

    return jsonOk({ ok: true });
}
