import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { eventTypes, themes } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { mediaUrl } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { ThemesManager } from '@/components/admin/CatalogManagers';

export const dynamic = 'force-dynamic';

export default async function AdminThemesPage() {
    const admin = await requireAdmin();
    const [badges, themeRows, etRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(themes).orderBy(asc(themes.sortOrder)),
        db.select().from(eventTypes).orderBy(asc(eventTypes.sortOrder)),
    ]);

    return (
        <DashboardShell title="Tema & Template Builder" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <ThemesManager
                items={themeRows.map((t) => ({
                    id: t.id,
                    name: t.name,
                    slug: t.slug,
                    layoutStyle: t.layoutStyle,
                    navigationMode: t.navigationMode,
                    basePrice: t.basePrice,
                    photoPrice: t.photoPrice,
                    videoPrice: t.videoPrice,
                    previewUrl: mediaUrl(t.previewImagePath),
                }))}
                eventTypes={etRows.map((e) => ({ id: e.id, name: e.name }))}
            />
        </DashboardShell>
    );
}
