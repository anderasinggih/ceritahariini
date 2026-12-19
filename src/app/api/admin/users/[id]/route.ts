import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { hashPassword } from '@/lib/auth';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

const patchSchema = z.object({
    action: z.enum(['toggle_active', 'set_role', 'reset_password']).optional(),
    role: z.enum(['admin', 'customer']).optional(),
    password: z.string().min(8).max(120).optional(),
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
    const body = await request.json().catch(() => ({}));
    const parsed = patchSchema.safeParse(body ?? {});
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Data tidak valid.', 422);
    }

    const rows = await db.select().from(users).where(eq(users.id, targetId)).limit(1);
    const target = rows[0];
    if (!target) {
        return jsonError('Pengguna tidak ditemukan.', 404);
    }

    const action = parsed.data.action || 'toggle_active';

    if (action === 'toggle_active') {
        if (targetId === auth.user.id) {
            return jsonError('Tidak dapat menonaktifkan akun sendiri.', 422);
        }
        const nextActive = !target.isActive;
        await db.update(users).set({ isActive: nextActive }).where(eq(users.id, targetId));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'users',
            action: 'toggle_active',
            entityType: 'user',
            entityId: String(targetId),
            summary: `${nextActive ? 'Mengaktifkan' : 'Menonaktifkan'} akun ${target.email}`,
        });
        return jsonOk({ ok: true, isActive: nextActive });
    }

    if (action === 'set_role') {
        const role = parsed.data.role;
        if (!role) {
            return jsonError('Peran wajib dipilih.', 422);
        }
        if (targetId === auth.user.id && role !== 'admin') {
            return jsonError('Tidak dapat menurunkan peran akun sendiri.', 422);
        }
        await db.update(users).set({ role }).where(eq(users.id, targetId));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'users',
            action: 'set_role',
            entityType: 'user',
            entityId: String(targetId),
            summary: `Mengubah peran ${target.email} menjadi ${role}`,
        });
        return jsonOk({ ok: true, role });
    }

    if (action === 'reset_password') {
        const password = parsed.data.password;
        if (!password || password.length < 8) {
            return jsonError('Kata sandi baru minimal 8 karakter.', 422);
        }
        await db.update(users).set({ passwordHash: hashPassword(password) }).where(eq(users.id, targetId));
        await recordActivity({
            actorUserId: auth.user.id,
            module: 'users',
            action: 'reset_password',
            entityType: 'user',
            entityId: String(targetId),
            summary: `Mengatur ulang kata sandi akun ${target.email}`,
        });
        return jsonOk({ ok: true });
    }

    return jsonError('Aksi tidak dikenali.', 422);
}
