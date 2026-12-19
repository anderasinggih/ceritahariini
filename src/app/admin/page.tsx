import Link from 'next/link';
import { desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '@/db';
import { activityLogs, invitations, orders, themes, users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { formatDateTimeId, formatRupiah, formatShortDate, formatShortTime } from '@/lib/format';
import { validateStaticQris } from '@/lib/qris';
import { optionalSetting } from '@/lib/settings';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { AdminChart } from '@/components/admin/AdminChart';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
    const admin = await requireAdmin();
    const badges = await getAdminShellBadges();

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
        qrisRaw,
        paidMonthRow,
        activeInvRow,
        customerRow,
        pendingOrderRows,
        recentLogRows,
        allUsers,
        allThemes,
        allInvs,
        paidOrders14d,
    ] = await Promise.all([
        optionalSetting('qris_static_payload'),
        db
            .select({ total: sql<number>`coalesce(sum(${orders.totalAmount}), 0)` })
            .from(orders)
            .where(eq(orders.status, 'paid')),
        db.select({ total: sql<number>`count(*)` }).from(invitations).where(eq(invitations.status, 'active')),
        db.select({ total: sql<number>`count(*)` }).from(users).where(eq(users.role, 'customer')),
        db
            .select()
            .from(orders)
            .where(eq(orders.status, 'pending_verification'))
            .orderBy(desc(orders.id))
            .limit(6),
        db.select().from(activityLogs).orderBy(desc(activityLogs.id)).limit(6),
        db.select({ id: users.id, name: users.name }).from(users),
        db.select({ id: themes.id, name: themes.name }).from(themes),
        db.select({ id: invitations.id, themeId: invitations.themeId }).from(invitations),
        db
            .select({ totalAmount: orders.totalAmount, paidAt: orders.paidAt })
            .from(orders)
            .where(gte(orders.paidAt, new Date(Date.now() - 14 * 24 * 60 * 60 * 1000))),
    ]);

    let qrisError: string | null = null;
    let qrisReady = false;
    if (qrisRaw) {
        try {
            validateStaticQris(qrisRaw);
            qrisReady = true;
        } catch (err) {
            qrisError = err instanceof Error ? err.message : 'Payload QRIS tidak valid.';
        }
    }

    const userMap = new Map(allUsers.map((u) => [u.id, u.name]));
    const themeMap = new Map(allThemes.map((t) => [t.id, t.name]));
    const invThemeMap = new Map(allInvs.map((inv) => [inv.id, inv.themeId]));

    const revLabels: string[] = [];
    const revData: number[] = [];
    for (let i = 13; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        revLabels.push(d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }));
        const dayTotal = paidOrders14d
            .filter((o) => o.paidAt && o.paidAt.toISOString().slice(0, 10) === key)
            .reduce((s, o) => s + o.totalAmount, 0);
        revData.push(dayTotal);
    }

    const topThemes = allThemes.slice(0, 6);
    const themeLabels = topThemes.map((t) => t.name);
    const themeCounts = topThemes.map((t) => allInvs.filter((inv) => inv.themeId === t.id).length);

    return (
        <DashboardShell
            title="Ringkasan"
            area="admin"
            user={admin}
            unreadChatCount={badges.unreadChatCount}
            pendingPaymentsCount={badges.pendingPaymentsCount}
        >
            {qrisError && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
                    <span>QRIS Statis bermasalah: {qrisError}</span>
                    <Link href="/admin/qris" className="font-semibold underline">Perbaiki</Link>
                </div>
            )}
            {!qrisReady && !qrisError && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
                    <span>QRIS Statis belum diatur. Pembayaran pelanggan menunggu QRIS aktif.</span>
                    <Link href="/admin/qris" className="font-semibold underline">Atur QRIS</Link>
                </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                <Link href="/admin/payments" className="ui-card ui-hover-lift block p-3.5 sm:p-5">
                    <div className="text-[11px] text-cocoa-500 sm:text-xs dark:text-zinc-400">Perlu Validasi</div>
                    <div className="mt-1.5 text-xl font-semibold text-crimson-700 tabular-nums sm:text-2xl dark:text-crimson-400">
                        {badges.pendingPaymentsCount}
                    </div>
                </Link>
                <div className="ui-card p-3.5 sm:p-5">
                    <div className="text-[11px] text-cocoa-500 sm:text-xs dark:text-zinc-400">Total Pemasukan</div>
                    <div className="mt-1.5 truncate text-base font-semibold tabular-nums sm:text-2xl">
                        {formatRupiah(Number(paidMonthRow[0]?.total ?? 0))}
                    </div>
                </div>
                <Link href="/admin/invitations" className="ui-card ui-hover-lift block p-3.5 sm:p-5">
                    <div className="text-[11px] text-cocoa-500 sm:text-xs dark:text-zinc-400">Undangan Aktif</div>
                    <div className="mt-1.5 text-xl font-semibold tabular-nums sm:text-2xl">
                        {Number(activeInvRow[0]?.total ?? 0)}
                    </div>
                </Link>
                <Link href="/admin/crm" className="ui-card ui-hover-lift block p-3.5 sm:p-5">
                    <div className="text-[11px] text-cocoa-500 sm:text-xs dark:text-zinc-400">CRM Pelanggan</div>
                    <div className="mt-1.5 text-xl font-semibold tabular-nums sm:text-2xl">
                        {Number(customerRow[0]?.total ?? 0)}
                    </div>
                </Link>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-12">
                <div className="ui-card lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-cream-300 px-5 py-3.5 dark:border-zinc-800">
                        <h2 className="text-sm font-semibold">Antrean Pembayaran</h2>
                        <Link href="/admin/payments" className="text-xs font-medium text-crimson-700 hover:underline dark:text-crimson-400">
                            Semua
                        </Link>
                    </div>
                    {pendingOrderRows.length === 0 ? (
                        <div className="px-5 py-8 text-center text-xs text-cocoa-500 dark:text-zinc-400">
                            Tidak ada pembayaran menunggu validasi.
                        </div>
                    ) : (
                        <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                            {pendingOrderRows.map((o) => (
                                <div key={o.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                                    <div className="min-w-0">
                                        <div className="truncate text-xs font-semibold">{userMap.get(o.userId) || 'Pelanggan'}</div>
                                        <div className="mt-0.5 truncate text-[11px] text-cocoa-500 dark:text-zinc-400">
                                            {o.orderCode} • {(() => { const tid = invThemeMap.get(o.invitationId); return (tid ? themeMap.get(tid) : null) || 'Tema'; })()} • {formatDateTimeId(o.createdAt)}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <div className="text-xs font-semibold tabular-nums">{formatRupiah(o.totalAmount)}</div>
                                        <Link href="/admin/payments" className="text-[11px] font-medium text-crimson-700 underline dark:text-crimson-400">
                                            Cek
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="ui-card lg:col-span-5">
                    <div className="flex items-center justify-between border-b border-cream-300 px-5 py-3.5 dark:border-zinc-800">
                        <h2 className="text-sm font-semibold">Aktivitas Terbaru</h2>
                        <Link href="/admin/logs" className="text-xs font-medium text-crimson-700 hover:underline dark:text-crimson-400">
                            Semua Log
                        </Link>
                    </div>
                    {recentLogRows.length === 0 ? (
                        <div className="px-5 py-8 text-center text-xs text-cocoa-500 dark:text-zinc-400">
                            Belum ada aktivitas tercatat.
                        </div>
                    ) : (
                        <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                            {recentLogRows.map((log) => (
                                <div key={log.id} className="px-5 py-3 text-xs">
                                    <div className="font-medium text-cocoa-900 dark:text-zinc-100">{log.summary}</div>
                                    <div className="mt-0.5 text-[11px] text-cocoa-500 dark:text-zinc-400">
                                        {(log.actorUserId && userMap.get(log.actorUserId)) || 'Sistem'}, {formatShortDate(log.createdAt)} {formatShortTime(log.createdAt)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-12">
                <div className="ui-card p-5 lg:col-span-7">
                    <h2 className="mb-3 text-sm font-semibold">Pemasukan 14 Hari</h2>
                    <AdminChart type="line" labels={revLabels} label="Pemasukan (IDR)" data={revData} />
                </div>
                <div className="ui-card p-5 lg:col-span-5">
                    <h2 className="mb-3 text-sm font-semibold">Tema Populer</h2>
                    <AdminChart type="bar" labels={themeLabels} label="Undangan" data={themeCounts} />
                </div>
            </div>
        </DashboardShell>
    );
}
