import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession, hashPassword } from '@/lib/auth';
import { isIndonesianPhone } from '@/lib/format';
import { getClientIp, jsonError, jsonOk } from '@/lib/http';

const registerSchema = z.object({
    name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(120),
    email: z.string().trim().email('Email tidak valid.').max(160),
    phone: z.string().trim().optional().nullable(),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter.').max(100),
});

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(parsed.error.issues[0]?.message || 'Data pendaftaran tidak valid.', 422);
    }

    const phone = parsed.data.phone && parsed.data.phone !== '' ? parsed.data.phone : null;
    if (phone !== null && !isIndonesianPhone(phone)) {
        return jsonError('Nomor WhatsApp harus berformat Indonesia 08... (10-15 digit).', 422);
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
        return jsonError('Email tersebut sudah terdaftar.', 422);
    }

    const [result] = await db.insert(users).values({
        name: parsed.data.name,
        email,
        phone,
        passwordHash: hashPassword(parsed.data.password),
        role: 'customer',
        isActive: true,
    });

    await createSession(result.insertId, request.headers.get('user-agent'), getClientIp(request));

    return jsonOk(
        {
            user: { id: result.insertId, name: parsed.data.name, email, role: 'customer' },
            redirectTo: '/dashboard',
        },
        201,
    );
}
