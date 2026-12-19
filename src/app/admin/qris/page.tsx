import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { validateStaticQris } from '@/lib/qris';
import { optionalSetting } from '@/lib/settings';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { QrisSettingsClient } from '@/components/admin/QrisSettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminQrisPage() {
    const admin = await requireAdmin();
    const [badges, raw] = await Promise.all([
        getAdminShellBadges(),
        optionalSetting('qris_static_payload'),
    ]);

    let summary: { merchantName: string; merchantCity: string } | null = null;
    if (raw) {
        try {
            const s = validateStaticQris(raw);
            summary = { merchantName: s.merchantName, merchantCity: s.merchantCity };
        } catch {
            summary = null;
        }
    }

    return (
        <DashboardShell title="QRIS Statis" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <QrisSettingsClient initialPayload={raw || ''} merchantSummary={summary} />
        </DashboardShell>
    );
}
