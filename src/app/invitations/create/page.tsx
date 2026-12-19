import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, eventTypes, themes } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { cardPreviewForEventCode } from '@/lib/demo-content';
import { mediaUrl } from '@/lib/format';
import { resolveThemeDisplayPrice } from '@/lib/promo-pricing';
import { loadPromosWithThemes } from '@/lib/promo-queries';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { CreateInvitationForm } from '@/components/customer/CreateInvitationForm';

export const dynamic = 'force-dynamic';

export default async function CreateInvitationPage({
    searchParams,
}: {
    searchParams: Promise<{ theme?: string }>;
}) {
    const [user, params] = await Promise.all([requireUser(), searchParams]);
    const [etRows, themeRows, convRows, promosList] = await Promise.all([
        db.select().from(eventTypes).where(eq(eventTypes.isActive, true)).orderBy(asc(eventTypes.sortOrder)),
        db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.sortOrder)),
        db.select().from(chatConversations).where(eq(chatConversations.userId, user.id)).limit(1),
        loadPromosWithThemes(),
    ]);
    const etById = new Map(etRows.map((e) => [e.id, e]));

    return (
        <DashboardShell title="Buat Undangan" area="customer" user={user} unreadChatCount={convRows[0]?.customerUnreadCount ?? 0}>
            <CreateInvitationForm
                initialThemeSlug={params.theme?.trim() || null}
                eventTypes={etRows.map((e) => ({ id: e.id, name: e.name }))}
                themes={themeRows.map((t) => {
                    const preview = cardPreviewForEventCode(t.eventTypeId ? etById.get(t.eventTypeId)?.code : undefined);
                    const pricing = resolveThemeDisplayPrice(t, promosList);
                    return {
                        id: t.id,
                        name: t.name,
                        slug: t.slug,
                        eventTypeId: t.eventTypeId,
                        styleToken: t.styleToken,
                        layoutStyle: t.layoutStyle,
                        basePrice: pricing.effectivePrice,
                        strikePrice: pricing.strikePrice,
                        photoPrice: t.photoPrice,
                        videoPrice: t.videoPrice,
                        previewUrl: mediaUrl(t.previewImagePath),
                        previewTitle: preview.title,
                        previewSubtitle: preview.subtitle,
                        previewBadge: preview.badge,
                    };
                })}
            />
        </DashboardShell>
    );
}
