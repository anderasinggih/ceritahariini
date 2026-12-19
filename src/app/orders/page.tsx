import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { chatConversations, invitations, orders, themes } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { formatDateTimeId, formatRupiah } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';

export const dynamic = 'force-dynamic';

function formatSelectedOptions(opts: string[] | null | undefined): string {
    if (!opts || opts.length === 0) return 'Standar';
    return opts
        .map((o) => {
            if (o === 'dengan_foto' || o === 'foto') return 'Dengan Foto';
            if (o === 'tanpa_foto') return 'Tanpa Foto';
            if (o === 'video') return 'Add-on Video';
            return o;
        })
        .join(' + ');
}

export default async function CustomerOrdersPage() {
    const user = await requireUser();
    const [orderRows, invRows, themeRows, convRows] = await Promise.all([
        db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.id)),
        db.select().from(invitations).where(eq(invitations.userId, user.id)),
        db.select({ id: themes.id, name: themes.name }).from(themes),
        db.select().from(chatConversations).where(eq(chatConversations.userId, user.id)).limit(1),
    ]);

    const invMap = new Map(invRows.map((i) => [i.id, i]));
    const themeMap = new Map(themeRows.map((t) => [t.id, t.name]));

    const statusLabelMap: Record<string, string> = {
        unpaid: 'Belum Dibayar',
        pending_verification: 'Menunggu Verifikasi',
        paid: 'Lunas',
        rejected: 'Ditolak',
        expired: 'Kedaluwarsa',
        cancelled: 'Dibatalkan',
    };

    return (
        <DashboardShell title="Pesanan" area="customer" user={user} unreadChatCount={convRows[0]?.customerUnreadCount ?? 0}>
            <div className="ui-card overflow-hidden">
                <div className="border-b border-cream-300 px-5 py-4 dark:border-zinc-800">
                    <h2 className="text-sm font-semibold">Riwayat Pesanan</h2>
                </div>
                {orderRows.length === 0 ? (
                    <div className="px-5 py-10 text-center text-xs text-cocoa-500">Belum ada pesanan.</div>
                ) : (
                    <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                        {orderRows.map((o) => {
                            const inv = invMap.get(o.invitationId);
                            const themeName = inv ? themeMap.get(inv.themeId) : null;
                            const optsLabel = formatSelectedOptions(o.selectedOptionsJson);
                            return (
                                <Link
                                    key={o.id}
                                    href={`/orders/${o.id}`}
                                    className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm transition hover:bg-cream-100/70 sm:px-5 sm:py-4 dark:hover:bg-zinc-900/60"
                                >
                                    <div className="min-w-0 flex-1 space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="truncate text-xs font-semibold tabular-nums sm:text-sm">{o.orderCode}</span>
                                            <span className="shrink-0 rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-medium text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                                                {statusLabelMap[o.status] ?? o.status}
                                            </span>
                                        </div>
                                        <div className="truncate text-xs text-cocoa-600 dark:text-zinc-300">
                                            {inv?.title || 'Undangan'} · Tema {themeName || '-'} ({optsLabel})
                                        </div>
                                        <div className="truncate text-[11px] text-cocoa-500 dark:text-zinc-400">
                                            {o.paidAt ? `Lunas ${formatDateTimeId(o.paidAt)}` : formatDateTimeId(o.createdAt)}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <div className="text-xs font-semibold tabular-nums sm:text-sm">{formatRupiah(o.totalAmount)}</div>
                                        <span className="text-[11px] font-medium text-crimson-700 dark:text-crimson-400">Lihat →</span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardShell>
    );
}
