import { notFound, redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, invitations, orders, themes } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { mediaUrl } from '@/lib/format';
import { resolveThemeDisplayPrice } from '@/lib/promo-pricing';
import { loadPromosWithThemes } from '@/lib/promo-queries';
import { optionalSetting } from '@/lib/settings';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { OrderCreateClient } from '@/components/customer/OrderCreateClient';

export const dynamic = 'force-dynamic';

export default async function CreateOrderPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await requireUser();
    const { id } = await params;
    const invId = parseInt(id, 10);

    const [invRows, orderRows, convRows] = await Promise.all([
        db.select().from(invitations).where(eq(invitations.id, invId)).limit(1),
        db.select().from(orders).where(eq(orders.invitationId, invId)).orderBy(desc(orders.id)).limit(1),
        db.select().from(chatConversations).where(eq(chatConversations.userId, user.id)).limit(1),
    ]);

    const inv = invRows[0];
    if (!inv) notFound();
    if (inv.userId !== user.id) redirect('/dashboard');

    const existingOrder = orderRows[0];
    if (existingOrder && (existingOrder.status === 'paid' || existingOrder.status === 'pending_verification')) {
        redirect(`/orders/${existingOrder.id}`);
    }

    const themeRows = await db.select().from(themes).where(eq(themes.id, inv.themeId)).limit(1);
    const theme = themeRows[0];
    if (!theme) notFound();

    const prevOpts = (existingOrder?.selectedOptionsJson as string[] | null) ?? null;
    const initialIncludePhoto = prevOpts ? (prevOpts.includes('dengan_foto') || prevOpts.includes('foto')) : false;
    const initialIncludeVideo = prevOpts ? prevOpts.includes('video') : false;
    const initialIncludeServiceBuild = prevOpts ? prevOpts.includes('jasa_dibuatkan') : false;
    const serviceBuildEnabledSetting = (await optionalSetting('service_build_enabled')) === '1';
    const serviceBuildFee = parseInt((await optionalSetting('service_build_fee')) || '0', 10) || 0;
    const serviceBuildLabel = (await optionalSetting('service_build_label')) || '';
    const serviceBuildEnabled = serviceBuildEnabledSetting && serviceBuildFee > 0 && serviceBuildLabel.length > 0;

    const allPromos = await loadPromosWithThemes();
    const pricing = resolveThemeDisplayPrice(theme, allPromos);

    return (
        <DashboardShell title="Pembayaran Undangan" area="customer" user={user} unreadChatCount={convRows[0]?.customerUnreadCount ?? 0}>
            <OrderCreateClient
                invitationId={inv.id}
                invitationTitle={inv.title}
                initialIncludePhoto={initialIncludePhoto}
                initialIncludeVideo={initialIncludeVideo}
                initialIncludeServiceBuild={initialIncludeServiceBuild}
                serviceBuild={{ enabled: serviceBuildEnabled, fee: serviceBuildFee, label: serviceBuildLabel }}
                theme={{
                    name: theme.name,
                    basePrice: pricing.effectivePrice,
                    strikePrice: pricing.strikePrice,
                    photoPrice: theme.photoPrice,
                    videoPrice: theme.videoPrice,
                    previewUrl: mediaUrl(theme.previewImagePath),
                }}
            />
        </DashboardShell>
    );
}
