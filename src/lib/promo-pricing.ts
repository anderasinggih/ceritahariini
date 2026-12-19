export interface ActivePromoCandidate {
    id: number;
    code: string;
    name: string;
    discountType: 'percent' | 'fixed';
    discountValue: number;
    minOrderAmount: number;
    maxDiscountAmount: number | null;
    applyMode: 'coupon' | 'auto_discount';
    appliesToAll: boolean;
    usageLimit: number | null;
    usedCount: number;
    startsAt: Date | null;
    endsAt: Date | null;
    isActive: boolean;
    themeIds: number[];
}

export interface ResolvedThemePrice {
    basePrice: number;
    effectivePrice: number;
    strikePrice: number | null;
    discountAmount: number;
    promoCode: string | null;
    promoName: string | null;
}

export function isPromoWindowActive(
    promo: Pick<ActivePromoCandidate, 'isActive' | 'startsAt' | 'endsAt' | 'usageLimit' | 'usedCount'>,
    nowMs: number = Date.now(),
): boolean {
    if (!promo.isActive) return false;
    if (promo.startsAt && promo.startsAt.getTime() > nowMs) return false;
    if (promo.endsAt && promo.endsAt.getTime() < nowMs) return false;
    if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) return false;
    return true;
}

export function promoAppliesToTheme(
    promo: Pick<ActivePromoCandidate, 'appliesToAll' | 'themeIds'>,
    themeId: number,
): boolean {
    if (promo.appliesToAll) return true;
    return promo.themeIds.includes(themeId);
}

export function computePromoDiscount(
    promo: Pick<ActivePromoCandidate, 'discountType' | 'discountValue' | 'maxDiscountAmount'>,
    amount: number,
): number {
    if (amount <= 0) return 0;
    let discount = promo.discountType === 'percent'
        ? Math.floor((amount * promo.discountValue) / 100)
        : promo.discountValue;
    if (promo.maxDiscountAmount !== null) {
        discount = Math.min(discount, promo.maxDiscountAmount);
    }
    return Math.max(0, Math.min(discount, amount));
}

export function resolveThemeDisplayPrice(
    theme: { id: number; basePrice: number; strikePrice?: number | null },
    promosList: ActivePromoCandidate[],
    nowMs: number = Date.now(),
): ResolvedThemePrice {
    const original = Math.max(0, theme.basePrice);
    let bestDiscount = 0;
    let bestPromo: ActivePromoCandidate | null = null;

    for (const promo of promosList) {
        if (promo.applyMode !== 'auto_discount') continue;
        if (!isPromoWindowActive(promo, nowMs)) continue;
        if (!promoAppliesToTheme(promo, theme.id)) continue;
        if (original < promo.minOrderAmount) continue;

        const discount = computePromoDiscount(promo, original);
        if (discount > bestDiscount) {
            bestDiscount = discount;
            bestPromo = promo;
        }
    }

    if (bestPromo && bestDiscount > 0) {
        return {
            basePrice: original,
            effectivePrice: Math.max(0, original - bestDiscount),
            strikePrice: original,
            discountAmount: bestDiscount,
            promoCode: bestPromo.code,
            promoName: bestPromo.name,
        };
    }

    return {
        basePrice: original,
        effectivePrice: original,
        strikePrice: null,
        discountAmount: 0,
        promoCode: null,
        promoName: null,
    };
}
