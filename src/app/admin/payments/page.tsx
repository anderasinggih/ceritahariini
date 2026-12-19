import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, orders, paymentConfirmations, promos, themes, users } from '@/db/schema';
import { getAdminShellBadges } from '@/lib/admin-shell';
import { requireAdmin } from '@/lib/auth';
import { formatDateTimeId, mediaUrl } from '@/lib/format';
import { DashboardShell } from '@/components/layouts/DashboardShell';
import { PaymentsClient } from '@/components/admin/PaymentsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPaymentsPage() {
    const admin = await requireAdmin();
    const [badges, orderRows, confRows, userRows, invRows, themeRows, promoRows] = await Promise.all([
        getAdminShellBadges(),
        db.select().from(orders).orderBy(desc(orders.id)),
        db.select().from(paymentConfirmations).orderBy(desc(paymentConfirmations.id)),
        db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone }).from(users),
        db.select({ id: invitations.id, title: invitations.title, slug: invitations.slug, themeId: invitations.themeId }).from(invitations),
        db.select({ id: themes.id, name: themes.name }).from(themes),
        db.select({ id: promos.id, code: promos.code }).from(promos),
    ]);

    const userMap = new Map(userRows.map((u) => [u.id, u]));
    const invMap = new Map(invRows.map((i) => [i.id, i]));
    const themeMap = new Map(themeRows.map((t) => [t.id, t.name]));
    const promoMap = new Map(promoRows.map((p) => [p.id, p.code]));
    const optionLabelMap: Record<string, string> = {
        dengan_foto: 'Dengan Foto',
        tanpa_foto: 'Tanpa Foto',
        video: 'Add-on Video',
    };
    const confByOrder = new Map<number, (typeof confRows)[number]>();
    for (const c of confRows) {
        if (!confByOrder.has(c.orderId)) confByOrder.set(c.orderId, c);
    }

    return (
        <DashboardShell title="Transaksi & Pembayaran" area="admin" user={admin} unreadChatCount={badges.unreadChatCount} pendingPaymentsCount={badges.pendingPaymentsCount}>
            <PaymentsClient
                orders={orderRows.map((o) => {
                    const conf = confByOrder.get(o.id);
                    const owner = userMap.get(o.userId);
                    const inv = invMap.get(o.invitationId);
                    const verifier = o.verifiedBy ? userMap.get(o.verifiedBy) : null;
                    const themeName = inv ? themeMap.get(inv.themeId) || null : null;
                    const selected = (o.selectedOptionsJson ?? []) as string[];
                    const optionLabels = selected.map((s) => optionLabelMap[s] || s).filter(Boolean);

                    return {
                        id: o.id,
                        orderCode: o.orderCode,
                        customerName: owner?.name || 'Pelanggan',
                        customerEmail: owner?.email || '',
                        customerPhone: owner?.phone || '',
                        invitationTitle: inv?.title || 'Undangan',
                        invitationSlug: inv?.slug || '',
                        themeName,
                        packageName: optionLabels.length ? optionLabels.join(' • ') : 'Standar',
                        promoCode: o.promoId ? promoMap.get(o.promoId) || null : null,
                        baseAmount: o.baseAmount,
                        discountAmount: o.discountAmount,
                        uniqueCode: o.uniqueCode,
                        totalAmount: o.totalAmount,
                        status: o.status,
                        createdAt: formatDateTimeId(o.createdAt),
                        expiresAt: formatDateTimeId(o.expiresAt),
                        paidAt: o.paidAt ? formatDateTimeId(o.paidAt) : null,
                        proofSubmittedAt: conf ? formatDateTimeId(conf.submittedAt) : null,
                        transferAmount: conf?.transferAmount ?? null,
                        verifiedByName: verifier?.name ?? null,
                        rejectionReason: o.rejectionReason ?? null,
                        proofUrl: conf ? mediaUrl(conf.proofImagePath) : null,
                        payerName: conf?.payerName ?? null,
                        note: conf?.note ?? null,
                    };
                })}
            />
        </DashboardShell>
    );
}
