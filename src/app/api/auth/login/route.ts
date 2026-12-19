import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession, verifyPassword } from '@/lib/auth';
import { getClientIp, jsonError, jsonOk } from '@/lib/http';

const loginSchema = z.object({
    email: z.string().email('Email tidak valid.'),
    password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Data masuk tidak valid.', 422);
    }

    const email = parsed.data.email.trim().toLowerCase();
    const rows = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            passwordHash: users.passwordHash,
            isActive: users.isActive,
        })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
    const user = rows[0];
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
        return jsonError('Email atau kata sandi tidak cocok.', 401);
    }
    if (!user.isActive) {
        return jsonError('Akun Anda sedang dinonaktifkan oleh admin.', 403);
    }

    await createSession(user.id, request.headers.get('user-agent'), getClientIp(request));

    return jsonOk({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        redirectTo: user.role === 'admin' ? '/admin' : '/dashboard',
    });
}
