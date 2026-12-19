import { asc, desc } from 'drizzle-orm';
import { db } from '@/db';
import { promoThemes, promos, themes } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { PromosManager } from '@/components/admin/CatalogManagers';

export const dynamic = 'force-dynamic';

export default async function AdminPromosPage() {
    const admin = await requireAdmin();
    const [badges, rows, linkRows, themeRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(promos).orderBy(desc(promos.id)),
        db.select().from(promoThemes),
        db.select({ id: themes.id, name: themes.name, basePrice: themes.basePrice }).from(themes).orderBy(asc(themes.sortOrder)),
    ]);

    const linkMap = new Map<number, number[]>();
    for (const link of linkRows) {
        const list = linkMap.get(link.promoId) ?? [];
        list.push(link.themeId);
        linkMap.set(link.promoId, list);
    }

    return (
        <DashboardShell title="Promo & Diskon Tema" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <PromosManager
                items={rows.map((p) => ({
                    id: p.id,
                    code: p.code,
                    name: p.name,
                    discountType: p.discountType,
                    discountValue: p.discountValue,
                    applyMode: p.applyMode,
                    appliesToAll: p.appliesToAll,
                    themeIds: linkMap.get(p.id) ?? [],
                    usageLimit: p.usageLimit,
                    usedCount: p.usedCount,
                    isActive: p.isActive,
                }))}
                themes={themeRows}
            />
        </DashboardShell>
    );
}
