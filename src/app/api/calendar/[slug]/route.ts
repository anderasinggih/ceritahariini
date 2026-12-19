import { NextResponse } from 'next/server';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, invitationEvents, invitations, themes } from '@/db/schema';
import { buildIcsContent } from '@/lib/calendar';
import { buildDemoInvitation } from '@/lib/demo-content';
import { slugify } from '@/lib/format';
import { jsonError } from '@/lib/http';
import { isInvitationActive } from '@/lib/invitations';
import { requireSetting } from '@/lib/settings';

export async function GET(
    request: Request,
    context: { params: Promise<{ slug: string }> },
): Promise<Response> {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const isDemo = searchParams.get('demo') === '1';
    const eventIdParam = Number(searchParams.get('eventId') || 0);
    const appUrl = (process.env.APP_URL || 'https://ceritahariini.my.id').replace(/\/$/, '');

    if (isDemo) {
        const themeRows = await db.select().from(themes).where(eq(themes.slug, slug)).limit(1);
        const theme = themeRows[0];
        if (!theme) {
            return jsonError('Tema demo tidak ditemukan.', 404);
        }
        const etRows = theme.eventTypeId
            ? await db.select().from(eventTypes).where(eq(eventTypes.id, theme.eventTypeId)).limit(1)
            : [];
        const et = etRows[0] ?? { code: 'wedding', name: 'Pernikahan' };
        const siteName = await requireSetting('site_name');
        const demo = buildDemoInvitation(theme, et, siteName, null);
        const ev = (eventIdParam > 0 ? demo.events.find((e) => e.id === eventIdParam) : null) ?? demo.events[0];
        if (!ev) {
            return jsonError('Jadwal acara tidak ditemukan.', 404);
        }

        const ics = buildIcsContent({
            uid: `demo-${theme.slug}-${ev.id}@ceritahariini.my.id`,
            title: demo.title,
            eventName: ev.name,
            eventDate: ev.eventDate,
            startTime: ev.startTime,
            endTime: ev.endTime,
            venueName: ev.venueName,
            venueAddress: ev.venueAddress,
            url: `${appUrl}/demo/${theme.slug}`,
        });
        const fileSlug = slugify(`${demo.title}-${ev.name}`) || 'undangan';

        return new NextResponse(ics, {
            status: 200,
            headers: {
                'Content-Type': 'text/calendar; charset=utf-8',
                'Content-Disposition': `attachment; filename="${fileSlug}.ics"`,
                'Cache-Control': 'public, max-age=600',
            },
        });
    }

    const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
    const inv = invRows[0];
    if (!inv || !isInvitationActive(inv)) {
        return jsonError('Undangan tidak ditemukan atau tidak aktif.', 404);
    }

    const evRows = eventIdParam > 0
        ? await db
              .select()
              .from(invitationEvents)
              .where(and(eq(invitationEvents.invitationId, inv.id), eq(invitationEvents.id, eventIdParam)))
              .limit(1)
        : await db
              .select()
              .from(invitationEvents)
              .where(eq(invitationEvents.invitationId, inv.id))
              .orderBy(asc(invitationEvents.sortOrder), asc(invitationEvents.id))
              .limit(1);

    const ev = evRows[0];
    if (!ev) {
        return jsonError('Jadwal acara tidak ditemukan.', 404);
    }

    const ics = buildIcsContent({
        uid: `inv-${inv.id}-ev-${ev.id}@ceritahariini.my.id`,
        title: inv.title,
        eventName: ev.name,
        eventDate: ev.eventDate,
        startTime: ev.startTime,
        endTime: ev.endTime,
        venueName: ev.venueName,
        venueAddress: ev.venueAddress,
        url: `${appUrl}/${inv.slug}`,
    });
    const fileSlug = slugify(`${inv.slug}-${ev.name}`) || 'undangan';

    return new NextResponse(ics, {
        status: 200,
        headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Content-Disposition': `attachment; filename="${fileSlug}.ics"`,
            'Cache-Control': 'public, max-age=300',
        },
    });
}
