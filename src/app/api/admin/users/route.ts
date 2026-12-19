import { and, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { hashPassword } from '@/lib/auth';
import { slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { recordActivity } from '@/lib/settings';

const createSchema = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().regex(/^08[0-9]{8,13}$/, 'Nomor WhatsApp harus format 08...').optional().or(z.literal('')),
    password: z.string().min(8).max(120),
    role: z.enum(['admin', 'customer']),
});

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Data pengguna tidak valid.', 422);
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing[0]) {
        return jsonError('Email sudah digunakan akun lain.', 422);
    }

    const [result] = await db.insert(users).values({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone ? parsed.data.phone : null,
        passwordHash: hashPassword(parsed.data.password),
        role: parsed.data.role,
        isActive: true,
    });

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'users',
        action: 'create',
        entityType: 'user',
        entityId: String(result.insertId),
        summary: `Menambah akun ${parsed.data.role} ${email}`,
    });

    return jsonOk({ ok: true, id: result.insertId }, 201);
}
