import { eq, like, or } from 'drizzle-orm';
import { db } from '@/db';
import { invitations } from '@/db/schema';
import { isReservedSlug, slugify } from '@/lib/format';
import { jsonOk, requireApiUser } from '@/lib/http';

export async function GET(request: Request) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const { searchParams } = new URL(request.url);
    const raw = searchParams.get('slug') || '';
    const base = slugify(raw);
    if (base.length < 2) {
        return jsonOk({ slug: base, available: false, adjusted: false });
    }

    const rows = await db
        .select({ slug: invitations.slug })
        .from(invitations)
        .where(or(eq(invitations.slug, base), like(invitations.slug, `${base}-%`)));

    const taken = new Set(rows.map((r) => r.slug));
    if (!isReservedSlug(base) && !taken.has(base)) {
        return jsonOk({ slug: base, available: true, adjusted: false });
    }

    for (let i = 2; i <= 999; i += 1) {
        const candidate = `${base}-${i}`;
        if (!isReservedSlug(candidate) && !taken.has(candidate)) {
            return jsonOk({ slug: candidate, available: false, adjusted: true });
        }
    }

    return jsonOk({ slug: `${base}-${Date.now().toString().slice(-4)}`, available: false, adjusted: true });
}
