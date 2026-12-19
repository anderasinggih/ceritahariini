import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { musicTracks } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { MusicTracksManager } from '@/components/admin/CatalogManagers';

export const dynamic = 'force-dynamic';

export default async function AdminMusicTracksPage() {
    const admin = await requireAdmin();
    const [badges, rows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(musicTracks).orderBy(asc(musicTracks.sortOrder)),
    ]);

    return (
        <DashboardShell title="Musik Latar" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <MusicTracksManager items={rows} />
        </DashboardShell>
    );
}
