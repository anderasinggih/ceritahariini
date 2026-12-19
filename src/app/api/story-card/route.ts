import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, guests, invitations, themes } from '@/db/schema';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { formatDateId, slugify } from '@/lib/format';
import { jsonError } from '@/lib/http';
import { isInvitationActive } from '@/lib/invitations';
import { renderStoryCardJpeg } from '@/lib/media';
import { requireSetting } from '@/lib/settings';

export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url);
    const slug = (searchParams.get('slug') || '').trim();
    const isDemo = searchParams.get('demo') === '1';
    const guestToken = (searchParams.get('g') || '').trim();
    const toParam = (searchParams.get('to') || '').trim();
    const sessionParam = (searchParams.get('s') || '').trim();

    if (slug === '') {
        return jsonError('Parameter slug wajib diisi.', 400);
    }

    const siteName = await requireSetting('site_name');

    let title = siteName;
    let eventDateLabel = '';
    let eventLabel = 'Undangan Online';
    let guestName = toParam !== '' ? toParam : 'Tamu Undangan';
    let sessionLabel: string | null = sessionParam !== '' ? sessionParam : null;
    let styleToken = 'theme-crimson-ribbon';
    let imagePath: string | null = 'images/demo/landing-hd-1.jpg';

    if (isDemo) {
        const themeRows = await db.select().from(themes).where(eq(themes.slug, slug)).limit(1);
        const theme = themeRows[0];
        if (!theme) {
            return jsonError('Tema demo tidak ditemukan.', 404);
        }
        const etRows = theme.eventTypeId
            ? await db.select().from(eventTypes).where(eq(eventTypes.id, theme.eventTypeId)).limit(1)
            : [];
        const et = etRows[0];
        const preview = cardPreviewForEventCode(et?.code);
        title = preview.title;
        eventDateLabel = preview.subtitle;
        eventLabel = preview.badge;
        guestName = toParam !== '' ? toParam : 'Budi Santoso';
        styleToken = theme.styleToken;
        imagePath = theme.previewImagePath || imagePath;
    } else {
        const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
        const inv = invRows[0];
        if (!inv || !isInvitationActive(inv)) {
            return jsonError('Undangan tidak ditemukan atau tidak aktif.', 404);
        }
        const [etRows, themeRows] = await Promise.all([
            db.select().from(eventTypes).where(eq(eventTypes.id, inv.eventTypeId)).limit(1),
            db.select().from(themes).where(eq(themes.id, inv.themeId)).limit(1),
        ]);
        const theme = themeRows[0];
        title = inv.title;
        eventLabel = etRows[0]?.name || 'Undangan';
        eventDateLabel = inv.eventDate ? formatDateId(inv.eventDate) : `Undangan ${eventLabel}`;
        styleToken = theme?.styleToken || styleToken;
        imagePath = inv.ogCoverPath || inv.coverImagePath || null;

        if (guestToken !== '') {
            const gRows = await db
                .select()
                .from(guests)
                .where(and(eq(guests.invitationId, inv.id), eq(guests.slugToken, guestToken)))
                .limit(1);
            if (gRows[0]) {
                guestName = gRows[0].name;
                sessionLabel = gRows[0].rsvpSession || sessionLabel;
            }
        }
    }

    const jpeg = await renderStoryCardJpeg({
        title,
        eventDateLabel,
        eventLabel,
        guestName,
        sessionLabel,
        siteName,
        styleToken,
        imagePath,
    });

    const safeSlug = slugify(slug) || 'undangan';

    return new NextResponse(new Uint8Array(jpeg), {
        status: 200,
        headers: {
            'Content-Type': 'image/jpeg',
            'Content-Disposition': `inline; filename="story-${safeSlug}.jpg"`,
            'Cache-Control': 'public, max-age=1800, s-maxage=1800',
        },
    });
}
