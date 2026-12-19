import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { promoThemes, promos } from '@/db/schema';
import type { ActivePromoCandidate } from './promo-pricing';

export async function loadPromosWithThemes(): Promise<ActivePromoCandidate[]> {
    const [promoRows, linkRows] = await Promise.all([
        db.select().from(promos).orderBy(desc(promos.id)),
        db.select().from(promoThemes),
    ]);

    const themeMap = new Map<number, number[]>();
    for (const link of linkRows) {
        const list = themeMap.get(link.promoId) ?? [];
        list.push(link.themeId);
        themeMap.set(link.promoId, list);
    }

    return promoRows.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        discountType: p.discountType,
        discountValue: p.discountValue,
        minOrderAmount: p.minOrderAmount,
        maxDiscountAmount: p.maxDiscountAmount,
        applyMode: p.applyMode,
        appliesToAll: p.appliesToAll,
        usageLimit: p.usageLimit,
        usedCount: p.usedCount,
        startsAt: p.startsAt,
        endsAt: p.endsAt,
        isActive: p.isActive,
        themeIds: themeMap.get(p.id) ?? [],
    }));
}
