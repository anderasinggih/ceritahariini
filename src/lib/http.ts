import { NextResponse } from 'next/server';
import { getCurrentUser, type AuthUser } from './auth';

export function jsonOk<T>(data: T, status = 200): NextResponse {
    return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400, fieldErrors?: Record<string, string>): NextResponse {
    return NextResponse.json(
        fieldErrors ? { error: message, errors: fieldErrors } : { error: message },
        { status },
    );
}

export async function requireApiUser(): Promise<{ user: AuthUser } | { response: NextResponse }> {
    const user = await getCurrentUser();
    if (!user) {
        return { response: jsonError('Silakan masuk terlebih dahulu.', 401) };
    }
    return { user };
}

export async function requireApiAdmin(): Promise<{ user: AuthUser } | { response: NextResponse }> {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth;
    }
    if (auth.user.role !== 'admin') {
        return { response: jsonError('Anda tidak memiliki akses admin.', 403) };
    }
    return auth;
}

export function getClientIp(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
        return forwarded.split(',')[0].trim();
    }
    return request.headers.get('x-real-ip') || '127.0.0.1';
}
