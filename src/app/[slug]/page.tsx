import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { guests, invitations } from '@/db/schema';
import { formatDateId, resolvePublicAppUrl } from '@/lib/format';
import { hashVisitor, isInvitationActive, loadPublicInvitationView } from '@/lib/invitations';
import { OG_IMAGE_HEIGHT, OG_IMAGE_VERSION, OG_IMAGE_WIDTH } from '@/lib/og-image';
import { requireSetting } from '@/lib/settings';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';
import { BrandLogo } from '@/components/ui/BrandLogo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ to?: string; g?: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const sp = await searchParams;
    const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
    const inv = invRows[0];
    if (!inv || !isInvitationActive(inv)) {
        return { title: 'Undangan Tidak Tersedia' };
    }

    const siteName = await requireSetting('site_name');
    let guestName = sp.to?.trim() || '';
    if (!guestName && sp.g) {
        const gRows = await db
            .select({ name: guests.name })
            .from(guests)
            .where(and(eq(guests.invitationId, inv.id), eq(guests.slugToken, sp.g.trim())))
            .limit(1);
        guestName = gRows[0]?.name || '';
    }

    const appUrl = resolvePublicAppUrl(await headers());
    const ogQuery = new URLSearchParams({ slug, v: String(OG_IMAGE_VERSION) });
    if (sp.g) ogQuery.set('g', sp.g);
    if (guestName) ogQuery.set('to', guestName);
    const ogImageUrl = `${appUrl}/api/og?${ogQuery.toString()}`;

    const fullTitle = guestName ? `Undangan ${inv.title} untuk ${guestName}` : `Undangan ${inv.title}`;
    const descDate = inv.eventDate ? formatDateId(inv.eventDate) : 'Buka tautan untuk melihat jadwal, lokasi, dan konfirmasi kehadiran.';
    const description = guestName
        ? `Kepada Yth. ${guestName}, kami mengundang Anda hadir di ${inv.title} (${descDate}).`
        : `${inv.title} (${descDate}).`;

    return {
        title: `${fullTitle} | ${siteName}`,
        description,
        openGraph: {
            title: fullTitle,
            description,
            siteName,
            type: 'website',
            url: `${appUrl}/${slug}`,
            images: [{ url: ogImageUrl, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: fullTitle }],
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description,
            images: [ogImageUrl],
        },
    };
}

export default async function PublicInvitationPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ to?: string; g?: string }>;
}) {
    const { slug } = await params;
    const sp = await searchParams;
    const h = await headers();
    const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const ua = h.get('user-agent') || '';

    const invRows = await db.select().from(invitations).where(eq(invitations.slug, slug)).limit(1);
    const inv = invRows[0];
    if (!inv) {
        notFound();
    }

    if (!isInvitationActive(inv)) {
        const expired = inv.expiresAt ? inv.expiresAt.getTime() < Date.now() : false;
        return (
            <div className="ui-shell-public full-lvh flex items-center justify-center px-4 py-10">
                <div className="ui-card w-full max-w-md p-8 text-center">
                    <div className="mx-auto flex w-fit justify-center">
                        <BrandLogo variant="crimson" size="md" />
                    </div>
                    <div className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700">Tautan Undangan</div>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-cocoa-900">
                        {expired ? 'Masa aktif undangan sudah berakhir' : 'Undangan belum tersedia'}
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-cocoa-600">
                        {expired
                            ? 'Tautan undangan ini sudah melewati masa aktifnya. Silakan hubungi pemilik undangan untuk informasi terbaru.'
                            : 'Undangan ini sedang disiapkan atau belum dipublikasikan oleh pemiliknya.'}
                    </p>
                    <div className="mt-6">
                        <Link href="/" className="ui-btn ui-btn-primary ui-btn-md w-full">
                            Kembali ke Beranda
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const data = await loadPublicInvitationView({
        slug,
        guestToken: sp.g ?? null,
        toName: sp.to ?? null,
        visitorHash: hashVisitor(ip, ua),
        isPreview: false,
    });

    if (!data) {
        notFound();
    }

    return <InvitationExperience data={data} />;
}
