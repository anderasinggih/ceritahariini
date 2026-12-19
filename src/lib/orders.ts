import crypto from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, orders, promoThemes, promos, themes } from '@/db/schema';
import { resolveThemeDisplayPrice } from './promo-pricing';
import { loadPromosWithThemes } from './promo-queries';
import { convertStaticToDynamicQris } from './qris';
import { optionalSetting, recordActivity } from './settings';

export interface ThemeOrderSelection {
    includePhoto: boolean;
    includeVideo: boolean;
    includeServiceBuild: boolean;
    serviceBuildFee: number;
}

export function calculateThemeSubtotal(
    theme: { basePrice: number; photoPrice: number; videoPrice: number },
    selection: ThemeOrderSelection,
): number {
    let total = theme.basePrice;
    if (selection.includePhoto) total += theme.photoPrice;
    if (selection.includeVideo) total += theme.videoPrice;
    if (selection.includeServiceBuild) total += Math.max(0, selection.serviceBuildFee);
    return Math.max(0, total);
}

export async function evaluatePromoCode(codeRaw: string, baseAmount: number, themeId?: number): Promise<{
    promoId: number;
    code: string;
    name: string;
    discountAmount: number;
}> {
    const code = codeRaw.trim().toUpperCase();
    const rows = await db.select().from(promos).where(eq(promos.code, code)).limit(1);
    const promo = rows[0];
    if (!promo || !promo.isActive) {
        throw new Error('Kode promo tidak ditemukan atau sudah tidak aktif.');
    }
    if (themeId && !promo.appliesToAll) {
        const links = await db.select({ themeId: promoThemes.themeId }).from(promoThemes).where(eq(promoThemes.promoId, promo.id));
        if (!links.some((l) => l.themeId === themeId)) {
            throw new Error('Kode promo ini tidak berlaku untuk tema yang dipilih.');
        }
    }
    const now = Date.now();
    if (promo.startsAt && promo.startsAt.getTime() > now) {
        throw new Error('Kode promo belum berlaku.');
    }
    if (promo.endsAt && promo.endsAt.getTime() < now) {
        throw new Error('Masa berlaku kode promo sudah habis.');
    }
    if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) {
        throw new Error('Kuota pemakaian kode promo sudah habis.');
    }
    if (baseAmount < promo.minOrderAmount) {
        throw new Error(`Minimal belanja untuk promo ini adalah Rp ${promo.minOrderAmount.toLocaleString('id-ID')}.`);
    }

    let discount = promo.discountType === 'percent'
        ? Math.floor((baseAmount * promo.discountValue) / 100)
        : promo.discountValue;
    if (promo.maxDiscountAmount !== null) {
        discount = Math.min(discount, promo.maxDiscountAmount);
    }
    discount = Math.max(0, Math.min(discount, baseAmount));

    return { promoId: promo.id, code: promo.code, name: promo.name, discountAmount: discount };
}

function generateOrderCode(): string {
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    return `CH${ymd}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function nextUniqueCode(minCode: number, maxCode: number): Promise<number> {
    const start = Math.max(1, minCode);
    const end = Math.max(start, maxCode);
    const [row] = await db
        .select({ max: sql<number | null>`max(${orders.uniqueCode})` })
        .from(orders);
    const max = row?.max ?? null;
    const candidate = max === null || max < start ? start : max + 1;
    if (candidate > end) {
        return start;
    }
    return candidate;
}

export async function createOrderWithDynamicQris(input: {
    userId: number;
    invitationId: number;
    includePhoto: boolean;
    includeVideo: boolean;
    includeServiceBuild: boolean;
    promoCode: string | null;
}): Promise<number> {
    const invRows = await db.select().from(invitations).where(eq(invitations.id, input.invitationId)).limit(1);
    const inv = invRows[0];
    if (!inv || inv.userId !== input.userId) {
        throw new Error('Undangan tidak ditemukan.');
    }
    const themeRows = await db.select().from(themes).where(eq(themes.id, inv.themeId)).limit(1);
    const theme = themeRows[0];
    if (!theme || !theme.isActive) {
        throw new Error('Tema undangan tidak ditemukan.');
    }

    const serviceBuildEnabled = (await optionalSetting('service_build_enabled')) === '1';
    const serviceBuildFee = parseInt((await optionalSetting('service_build_fee')) || '0', 10) || 0;
    const includeServiceBuild = serviceBuildEnabled && input.includeServiceBuild;
    const allPromos = await loadPromosWithThemes();
    const themePrice = resolveThemeDisplayPrice(theme, allPromos);
    const baseAmount = calculateThemeSubtotal(
        { basePrice: themePrice.effectivePrice, photoPrice: theme.photoPrice, videoPrice: theme.videoPrice },
        {
            includePhoto: input.includePhoto,
            includeVideo: input.includeVideo,
            includeServiceBuild,
            serviceBuildFee,
        },
    );
    let promoId: number | null = null;
    let discountAmount = 0;
    if (input.promoCode && input.promoCode.trim()) {
        const promo = await evaluatePromoCode(input.promoCode, baseAmount, theme.id);
        promoId = promo.promoId;
        discountAmount = promo.discountAmount;
    }

    const qrisStatic = await optionalSetting('qris_static_payload');
    if (!qrisStatic) {
        throw new Error('Pembayaran QRIS sedang dalam pemeliharaan. Hubungi admin lewat menu Chat untuk bantuan.');
    }
    const uniqueEnabled = (await optionalSetting('qris_unique_code_enabled')) !== '0';
    const minUnique = parseInt((await optionalSetting('qris_unique_code_min')) || '11', 10);
    const maxUnique = parseInt((await optionalSetting('qris_unique_code_max')) || '299', 10);
    const expiryHours = parseInt((await optionalSetting('order_expiry_hours')) || '24', 10) || 24;

    const uniqueCode = uniqueEnabled ? await nextUniqueCode(minUnique, maxUnique) : 0;
    const totalAmount = Math.max(1000, baseAmount - discountAmount + uniqueCode);
    const qrisDynamicPayload = convertStaticToDynamicQris(qrisStatic, totalAmount);

    const orderCode = generateOrderCode();
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);
    const selectedOptions: string[] = [input.includePhoto ? 'dengan_foto' : 'tanpa_foto'];
    if (input.includeVideo) selectedOptions.push('video');
    if (includeServiceBuild) selectedOptions.push('jasa_dibuatkan');

    const existing = await db.select().from(orders).where(eq(orders.invitationId, inv.id)).limit(1);
    const previousOrder = existing[0] ?? null;
    let orderId: number;
    if (previousOrder && (previousOrder.status === 'unpaid' || previousOrder.status === 'rejected' || previousOrder.status === 'expired')) {
        orderId = previousOrder.id;
        await db.update(orders).set({
            packageId: null,
            promoId,
            baseAmount,
            discountAmount,
            uniqueCode,
            totalAmount,
            qrisDynamicPayload,
            status: 'unpaid',
            expiresAt,
            paidAt: null,
            verifiedBy: null,
            rejectionReason: null,
            selectedOptionsJson: selectedOptions,
        }).where(eq(orders.id, orderId));
        await db.update(invitations)
            .set({ status: 'pending_payment', packageId: null })
            .where(eq(invitations.id, inv.id));

        if (previousOrder.promoId && previousOrder.promoId !== promoId) {
            await db.update(promos)
                .set({ usedCount: sql`greatest(0, ${promos.usedCount} - 1)` })
                .where(eq(promos.id, previousOrder.promoId));
        }
        if (promoId && previousOrder.promoId !== promoId) {
            await db.update(promos)
                .set({ usedCount: sql`${promos.usedCount} + 1` })
                .where(eq(promos.id, promoId));
        }
    } else if (previousOrder) {
        throw new Error('Pesanan untuk undangan ini sudah ada. Lanjutkan dari halaman pesanan.');
    } else {
        const [res] = await db.insert(orders).values({
            orderCode,
            userId: input.userId,
            invitationId: inv.id,
            packageId: null,
            promoId,
            baseAmount,
            discountAmount,
            uniqueCode,
            totalAmount,
            qrisDynamicPayload,
            status: 'unpaid',
            expiresAt,
            selectedOptionsJson: selectedOptions,
        });
        orderId = res.insertId;
        await db.update(invitations)
            .set({ status: 'pending_payment', packageId: null })
            .where(eq(invitations.id, inv.id));

        if (promoId) {
            await db.update(promos)
                .set({ usedCount: sql`${promos.usedCount} + 1` })
                .where(eq(promos.id, promoId));
        }
    }

    await recordActivity({
        actorUserId: input.userId,
        module: 'orders',
        action: 'create',
        entityType: 'order',
        entityId: String(orderId),
        summary: `Membuat pesanan ${previousOrder?.orderCode || orderCode} (${theme.name}) untuk undangan ${inv.title}`,
    });

    return orderId;
}

export async function approveOrderAtomically(orderId: number, adminUserId: number): Promise<void> {
    const activeDaysRaw = await optionalSetting('invitation_active_days');
    const activeDays = activeDaysRaw !== null && activeDaysRaw !== '' ? parseInt(activeDaysRaw, 10) : 365;

    await db.transaction(async (tx) => {
        const lockedRows = await tx
            .select()
            .from(orders)
            .where(eq(orders.id, orderId))
            .for('update');

        const order = lockedRows[0];
        if (!order) {
            throw new Error('Pesanan tidak ditemukan.');
        }
        if (order.status !== 'pending_verification' && order.status !== 'unpaid') {
            throw new Error('Status pesanan tidak dapat disetujui lagi.');
        }

        const now = new Date();
        const expiresAt = Number.isFinite(activeDays) && activeDays > 0
            ? new Date(now.getTime() + activeDays * 24 * 60 * 60 * 1000)
            : null;

        await tx
            .update(orders)
            .set({
                status: 'paid',
                paidAt: order.paidAt ?? now,
                verifiedBy: adminUserId,
                rejectionReason: null,
            })
            .where(eq(orders.id, order.id));

        await tx
            .update(invitations)
            .set({
                status: 'active',
                packageId: null,
                publishedAt: now,
                expiresAt,
            })
            .where(eq(invitations.id, order.invitationId));
    });

    await recordActivity({
        actorUserId: adminUserId,
        module: 'payments',
        action: 'approve_order',
        entityType: 'order',
        entityId: String(orderId),
        summary: `Menyetujui pembayaran pesanan #${orderId}`,
    });
}

export async function rejectOrderAtomically(orderId: number, adminUserId: number, reason: string): Promise<void> {
    await db.transaction(async (tx) => {
        const lockedRows = await tx
            .select()
            .from(orders)
            .where(eq(orders.id, orderId))
            .for('update');

        const order = lockedRows[0];
        if (!order) {
            throw new Error('Pesanan tidak ditemukan.');
        }
        if (order.status === 'paid') {
            throw new Error('Pesanan yang sudah lunas tidak dapat ditolak.');
        }

        await tx
            .update(orders)
            .set({
                status: 'rejected',
                verifiedBy: adminUserId,
                rejectionReason: reason.trim(),
            })
            .where(eq(orders.id, order.id));
    });

    await recordActivity({
        actorUserId: adminUserId,
        module: 'payments',
        action: 'reject_order',
        entityType: 'order',
        entityId: String(orderId),
        summary: `Menolak pembayaran pesanan #${orderId}: ${reason.trim()}`,
    });
}
