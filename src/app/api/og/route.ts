import { NextResponse } from 'next/server';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, guests, invitationGalleries, invitations, themes } from '@/db/schema';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { formatDateId } from '@/lib/format';
import { renderOgCoverJpeg } from '@/lib/media';
import { requireSetting } from '@/lib/settings';

export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url);
    const slug = (searchParams.get('slug') || '').trim();
    const isDemo = searchParams.get('demo') === '1';
    const guestToken = (searchParams.get('g') || '').trim();
    const toParam = (searchParams.get('to') || '').trim();
    const siteName = await requireSetting('site_name');

    let title = siteName;
    let subtitle = await requireSetting('site_tagline');
    let eventLabel = 'Undangan Online';
    let guestName: string | null = toParam !== '' ? toParam : null;
    let imagePath: string | null = 'images/demo/landing-hd-1.jpg';
    let imagePaths: Array<string | null> = [];

    if (isDemo && slug !== '') {
        const themeRows = await db.select().from(themes).where(eq(themes.slug, slug)).limit(1);
        const theme = themeRows[0];
        if (theme) {
            const etRows = theme.eventTypeId
                ? await db.select().from(eventTypes).where(eq(eventTypes.id, theme.eventTypeId)).limit(1)
                : [];
            const et = etRows[0];
            const preview = cardPreviewForEventCode(et?.code);
            title = preview.title;
            subtitle = `${preview.subtitle} | Tema ${theme.name}`;
            eventLabel = preview.badge;
            guestName = guestName || 'Budi Santoso';
            imagePath = theme.previewImagePath || imagePath;
            imagePaths = [
                imagePath,
                'images/demo/landing-hd-1.jpg',
                'images/demo/landing-hd-2.jpg',
                'images/demo/couple-editorial-1.jpg',
            ];
        }
    } else if (slug !== '') {
        const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
        const inv = invRows[0];
        if (inv) {
            const [etRows, galleryRows] = await Promise.all([
                db.select().from(eventTypes).where(eq(eventTypes.id, inv.eventTypeId)).limit(1),
                db
                    .select({ imagePath: invitationGalleries.imagePath })
                    .from(invitationGalleries)
                    .where(eq(invitationGalleries.invitationId, inv.id))
                    .orderBy(asc(invitationGalleries.sortOrder))
                    .limit(4),
            ]);
            title = inv.title;
            eventLabel = etRows[0]?.name || 'Undangan';
            subtitle = inv.eventDate ? formatDateId(inv.eventDate) : `Undangan ${eventLabel}`;
            imagePath = inv.ogCoverPath || inv.coverImagePath || null;
            imagePaths = [
                imagePath,
                inv.coverImagePath,
                ...galleryRows.map((g) => g.imagePath),
            ];

            if (guestToken !== '') {
                const gRows = await db
                    .select()
                    .from(guests)
                    .where(and(eq(guests.invitationId, inv.id), eq(guests.slugToken, guestToken)))
                    .limit(1);
                if (gRows[0]) {
                    guestName = gRows[0].name;
                }
            }
        }
    }

    const jpeg = await renderOgCoverJpeg({
        title,
        subtitle,
        eventLabel,
        guestName,
        siteName,
        imagePath,
        imagePaths,
    });

    return new NextResponse(new Uint8Array(jpeg), {
        status: 200,
        headers: {
            'Content-Type': 'image/jpeg',
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        },
    });
}
