import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { appSettings } from '@/db/schema';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { validateStaticQris } from '@/lib/qris';
import { recordActivity, upsertSetting } from '@/lib/settings';

export async function PUT(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const payload = String(body?.payload || '').trim();
    if (!payload) {
        return jsonError('Payload QRIS Statis wajib diisi.', 422);
    }

    try {
        const summary = validateStaticQris(payload);
        await upsertSetting({
            key: 'qris_static_payload',
            group: 'payment',
            label: 'Payload QRIS Statis',
            value: payload,
            valueType: 'text',
            actorUserId: auth.user.id,
        });
        return jsonOk({ ok: true, summary, message: 'QRIS Statis berhasil divalidasi dan disimpan.' });
    } catch (err) {
        return jsonError(err instanceof Error ? err.message : 'Payload QRIS tidak valid.', 422);
    }
}

export async function DELETE() {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    await db.delete(appSettings).where(eq(appSettings.settingKey, 'qris_static_payload'));
    await recordActivity({
        actorUserId: auth.user.id,
        module: 'settings',
        action: 'delete_qris',
        entityType: 'app_setting',
        entityId: 'qris_static_payload',
        summary: 'Menghapus konfigurasi QRIS Statis',
    });
    return jsonOk({ ok: true });
}
