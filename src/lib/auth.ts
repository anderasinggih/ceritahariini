import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '@/db';
import { sessions, users } from '@/db/schema';

export const SESSION_COOKIE_NAME = 'ceritahari_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: 'admin' | 'customer';
    isActive: boolean;
}

export function hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
    const parts = storedHash.split(':');
    if (parts.length !== 2) {
        return false;
    }
    const [salt, keyHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) {
        return false;
    }
    return crypto.timingSafeEqual(derived, keyBuf);
}

export async function createSession(
    userId: number,
    userAgent: string | null = null,
    ipAddress: string | null = null,
): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await db.insert(sessions).values({
        id: token,
        userId,
        userAgent: userAgent ? userAgent.slice(0, 255) : null,
        ipAddress: ipAddress ? ipAddress.slice(0, 64) : null,
        expiresAt,
    });

    const cookieStore = await cookies();
    const isHttps = (process.env.APP_URL ?? '').startsWith('https://');
    cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isHttps,
        path: '/',
        expires: expiresAt,
    });

    return token;
}

export async function destroySession(): Promise<void> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
        await db.delete(sessions).where(eq(sessions.id, token));
    }
    cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
        return null;
    }

    const rows = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            phone: users.phone,
            role: users.role,
            isActive: users.isActive,
        })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(and(eq(sessions.id, token), gt(sessions.expiresAt, new Date())))
        .limit(1);

    const user = rows[0];
    if (!user || !user.isActive) {
        return null;
    }
    return user;
}

export async function requireUser(): Promise<AuthUser> {
    const user = await getCurrentUser();
    if (!user) {
        redirect('/login');
    }
    return user;
}

export async function requireAdmin(): Promise<AuthUser> {
    const user = await requireUser();
    if (user.role !== 'admin') {
        redirect('/dashboard');
    }
    return user;
}
