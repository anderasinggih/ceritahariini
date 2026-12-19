import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, themes } from '@/db/schema';
import { buildDemoInvitation, cardPreviewForEventCode } from '@/lib/demo-content';
import { OG_IMAGE_HEIGHT, OG_IMAGE_VERSION, OG_IMAGE_WIDTH } from '@/lib/og-image';
import { requireSetting } from '@/lib/settings';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ to?: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const sp = await searchParams;
    const rows = await db.select().from(themes).where(eq(themes.slug, slug)).limit(1);
    const theme = rows[0];
    if (!theme || !theme.isActive) {
        return { title: 'Demo Tema Tidak Ditemukan' };
    }

    const etRows = theme.eventTypeId
        ? await db.select().from(eventTypes).where(eq(eventTypes.id, theme.eventTypeId)).limit(1)
        : [];
    const preview = cardPreviewForEventCode(etRows[0]?.code);
    const siteName = await requireSetting('site_name');
    const guestName = sp.to?.trim() || 'Budi Santoso';
    const appUrl = (process.env.APP_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
    const ogUrl = `${appUrl}/api/og?v=${OG_IMAGE_VERSION}&slug=${encodeURIComponent(slug)}&demo=1&to=${encodeURIComponent(guestName)}`;
    const title = `Demo ${theme.name} | ${preview.title}`;

    return {
        title: `${title} | ${siteName}`,
        description: `Pratinjau undangan tema ${theme.name} untuk ${guestName}.`,
        openGraph: {
            title,
            description: `Kepada Yth. ${guestName}, buka contoh undangan tema ${theme.name}.`,
            siteName,
            type: 'website',
            images: [{ url: ogUrl, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: title }],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            images: [ogUrl],
        },
    };
}

export default async function DemoThemePage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ to?: string }>;
}) {
    const { slug } = await params;
    const sp = await searchParams;

    const rows = await db.select().from(themes).where(eq(themes.slug, slug)).limit(1);
    const theme = rows[0];
    if (!theme || !theme.isActive) {
        notFound();
    }

    const etRows = theme.eventTypeId
        ? await db.select().from(eventTypes).where(eq(eventTypes.id, theme.eventTypeId)).limit(1)
        : [];
    const et = etRows[0] ?? { code: 'wedding', name: 'Pernikahan' };
    const siteName = await requireSetting('site_name');
    const data = buildDemoInvitation(theme, et, siteName, sp.to?.trim() || null);

    return <InvitationExperience data={data} initialOpened />;
}
