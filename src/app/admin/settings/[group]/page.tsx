import { notFound } from 'next/navigation';
import { asc, eq, ne } from 'drizzle-orm';
import { db } from '@/db';
import { appSettings, musicTracks } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { SiteSettingsClient } from '@/components/admin/SiteSettingsClient';

export const dynamic = 'force-dynamic';

const GROUPS = new Set(['branding', 'landing', 'contact', 'footer', 'social', 'checkout', 'invitation']);

export default async function AdminSettingsGroupPage({
    params,
}: {
    params: Promise<{ group: string }>;
}) {
    const { group } = await params;
    if (!GROUPS.has(group)) {
        notFound();
    }

    const admin = await requireAdmin();
    const [badges, rows, tracks] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(appSettings).where(ne(appSettings.settingKey, 'qris_static_payload')).orderBy(asc(appSettings.id)),
        db.select().from(musicTracks).where(eq(musicTracks.isActive, true)).orderBy(asc(musicTracks.sortOrder)),
    ]);

    return (
        <DashboardShell title="Pengaturan Situs" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <SiteSettingsClient
                activeGroup={group}
                items={rows.map((r) => ({
                    settingKey: r.settingKey,
                    settingGroup: r.settingGroup,
                    label: r.label,
                    value: r.value,
                    valueType: r.valueType,
                }))}
                musicTracks={tracks.map((t) => ({ id: t.id, title: t.title, artist: t.artist }))}
            />
        </DashboardShell>
    );
}
