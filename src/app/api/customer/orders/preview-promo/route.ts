import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, themes } from '@/db/schema';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';
import { calculateThemeSubtotal, evaluatePromoCode } from '@/lib/orders';
import { resolveThemeDisplayPrice } from '@/lib/promo-pricing';
import { loadPromosWithThemes } from '@/lib/promo-queries';
import { optionalSetting } from '@/lib/settings';

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const invitationId = parseInt(String(body?.invitationId || 0), 10);
    const includePhoto = body?.includePhoto === true;
    const includeVideo = body?.includeVideo === true;
    const includeServiceBuild = body?.includeServiceBuild === true;
    const code = String(body?.code || '').trim();

    const invRows = await db.select().from(invitations).where(eq(invitations.id, invitationId)).limit(1);
    const inv = invRows[0];
    if (!inv || inv.userId !== auth.user.id) {
        return jsonError('Undangan tidak ditemukan.', 404);
    }

    const themeRows = await db.select().from(themes).where(eq(themes.id, inv.themeId)).limit(1);
    const theme = themeRows[0];
    if (!theme || !theme.isActive) {
        return jsonError('Tema tidak ditemukan.', 404);
    }

    const serviceBuildEnabled = (await optionalSetting('service_build_enabled')) === '1';
    const serviceBuildFee = parseInt((await optionalSetting('service_build_fee')) || '0', 10) || 0;
    const allPromos = await loadPromosWithThemes();
    const themePrice = resolveThemeDisplayPrice(theme, allPromos);
    const baseAmount = calculateThemeSubtotal(
        { basePrice: themePrice.effectivePrice, photoPrice: theme.photoPrice, videoPrice: theme.videoPrice },
        { includePhoto, includeVideo, includeServiceBuild: serviceBuildEnabled && includeServiceBuild, serviceBuildFee },
    );
    try {
        const res = await evaluatePromoCode(code, baseAmount, theme.id);
        return jsonOk({
            code: res.code,
            name: res.name,
            discountAmount: res.discountAmount,
            finalBaseAmount: Math.max(0, baseAmount - res.discountAmount),
        });
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Kode promo tidak berlaku.', 422);
    }
}
