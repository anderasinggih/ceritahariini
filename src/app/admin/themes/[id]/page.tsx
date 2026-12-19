import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, themes } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { mediaUrl } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { ThemeEditorClient } from '@/components/admin/ThemeEditorClient';

export const dynamic = 'force-dynamic';

export default async function AdminThemeEditorPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const themeId = parseInt(id, 10);
    if (!Number.isFinite(themeId) || themeId <= 0) {
        notFound();
    }

    const admin = await requireAdmin();
    const [badges, rows, etRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(themes).where(eq(themes.id, themeId)).limit(1),
        db.select().from(eventTypes).orderBy(asc(eventTypes.sortOrder)),
    ]);

    const theme = rows[0];
    if (!theme) {
        notFound();
    }

    return (
        <DashboardShell
            title={`Edit Tema: ${theme.name}`}
            area="admin"
            user={admin}
            unreadChatCount={badges.unreadChatCount}
            pendingPaymentsCount={badges.pendingPaymentsCount}
        >
            <ThemeEditorClient
                theme={{
                    id: theme.id,
                    code: theme.code,
                    name: theme.name,
                    slug: theme.slug,
                    eventTypeId: theme.eventTypeId,
                    previewUrl: mediaUrl(theme.previewImagePath),
                    styleToken: theme.styleToken,
                    layoutStyle: theme.layoutStyle,
                    openingVariant: theme.openingVariant,
                    overlayVariant: theme.overlayVariant,
                    sectionOrderJson: theme.sectionOrderJson,
                    slideBgMode: theme.slideBgMode,
                    ribbonVariant: theme.ribbonVariant,
                    coverLayout: theme.coverLayout,
                    cardElevation: theme.cardElevation,
                    animationVariant: theme.animationVariant,
                    mapStyleVariant: theme.mapStyleVariant,
                    navigationMode: theme.navigationMode,
                    basePrice: theme.basePrice,
                    photoPrice: theme.photoPrice,
                    videoPrice: theme.videoPrice,
                    isActive: theme.isActive,
                    sortOrder: theme.sortOrder,
                }}
                eventTypes={etRows.map((e) => ({ id: e.id, name: e.name }))}
            />
        </DashboardShell>
    );
}
