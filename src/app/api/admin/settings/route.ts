import { ne } from 'drizzle-orm';
import { db } from '@/db';
import { appSettings } from '@/db/schema';
import { isIndonesianPhone, parseYouTubeId } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { isValidFooterMenuLine, upsertSetting } from '@/lib/settings';

const OPTIONAL_KEYS = new Set([
    'landing_music_track_id',
    'landing_youtube_url',
    'contact_phone',
    'contact_whatsapp_message',
    'office_hours',
    'office_maps_url',
]);

function isOptionalKey(key: string): boolean {
    return key.startsWith('social_') || OPTIONAL_KEYS.has(key);
}

export async function PUT(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const values: Record<string, string> = body?.settings && typeof body.settings === 'object' ? body.settings : {};

    const allRows = await db.select().from(appSettings).where(ne(appSettings.settingKey, 'qris_static_payload'));

    for (const row of allRows) {
        const key = row.settingKey;
        let nextVal = '';

        if (row.valueType === 'boolean') {
            nextVal = values[key] === '1' || values[key] === 'true' ? '1' : '0';
        } else {
            const raw = String(values[key] ?? '').trim();
            if (raw === '' && !isOptionalKey(key)) {
                return jsonError(`Pengaturan ${row.label} wajib diisi.`, 422);
            }
            if (row.valueType === 'integer' && !/^[0-9]+$/.test(raw)) {
                return jsonError(`Pengaturan ${row.label} harus berupa angka bulat.`, 422);
            }
            if (key === 'admin_whatsapp' && !isIndonesianPhone(raw)) {
                return jsonError('Nomor WhatsApp admin harus berformat 08... (10-15 digit).', 422);
            }
            if (key === 'support_email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
                return jsonError('Email bantuan tidak valid.', 422);
            }
            if (key === 'landing_youtube_url' && raw !== '') {
                try {
                    parseYouTubeId(raw);
                } catch (err) {
                    return jsonError(err instanceof Error ? err.message : 'Link YouTube tidak valid.', 422);
                }
            }
            if (key === 'office_maps_url' && raw !== '' && !raw.startsWith('http://') && !raw.startsWith('https://')) {
                return jsonError('Link Google Maps kantor harus diawali http:// atau https://.', 422);
            }
            if (key === 'footer_menu_links' && raw !== '') {
                for (const line of raw.split(/\r\n|\r|\n/)) {
                    const t = line.trim();
                    if (t !== '' && !isValidFooterMenuLine(t)) {
                        return jsonError(`Baris menu footer "${t}" tidak valid. Pakai format: Nama | /alamat`, 422);
                    }
                }
            }
            nextVal = raw;
        }

        if (nextVal !== row.value) {
            await upsertSetting({
                key: row.settingKey,
                group: row.settingGroup,
                label: row.label,
                value: nextVal,
                valueType: row.valueType,
                actorUserId: auth.user.id,
            });
        }
    }

    return jsonOk({ ok: true, message: 'Pengaturan situs berhasil disimpan.' });
}
