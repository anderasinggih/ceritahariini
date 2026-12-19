import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { activityLogs, appSettings } from '@/db/schema';
import { toWhatsappIntl } from './format';

const SOCIAL_PLATFORMS = [
    { key: 'instagram', label: 'Instagram', base: 'https://instagram.com/' },
    { key: 'tiktok', label: 'TikTok', base: 'https://www.tiktok.com/@' },
    { key: 'facebook', label: 'Facebook', base: 'https://facebook.com/' },
    { key: 'youtube', label: 'YouTube', base: 'https://youtube.com/@' },
    { key: 'x', label: 'X', base: 'https://x.com/' },
] as const;

export async function getAllSettingsMap(): Promise<Record<string, string>> {
    const rows = await db.select().from(appSettings);
    const map: Record<string, string> = {};
    for (const row of rows) {
        map[row.settingKey] = row.value;
    }
    return map;
}

export function pickRequiredSetting(map: Record<string, string>, key: string): string {
    const val = map[key];
    if (val === undefined || val.trim() === '') {
        throw new Error(`Pengaturan wajib "${key}" belum tersedia di database.`);
    }
    return val;
}

export function pickOptionalSetting(map: Record<string, string>, key: string): string | null {
    const val = map[key];
    if (val === undefined || val.trim() === '') {
        return null;
    }
    return val;
}

export async function requireSetting(key: string): Promise<string> {
    const rows = await db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, key))
        .limit(1);
    const row = rows[0];
    if (!row || row.value.trim() === '') {
        throw new Error(`Pengaturan wajib "${key}" belum tersedia di database.`);
    }
    return row.value;
}

export async function optionalSetting(key: string): Promise<string | null> {
    const rows = await db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, key))
        .limit(1);
    const row = rows[0];
    if (!row || row.value.trim() === '') {
        return null;
    }
    return row.value;
}

export async function recordActivity(input: {
    actorUserId: number | null;
    module: string;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
    changes?: Record<string, unknown> | null;
}): Promise<void> {
    await db.insert(activityLogs).values({
        actorUserId: input.actorUserId,
        module: input.module,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        summary: input.summary,
        changesJson: input.changes ?? null,
    });
}

export async function upsertSetting(input: {
    key: string;
    group: string;
    label: string;
    value: string;
    valueType: 'string' | 'text' | 'integer' | 'boolean';
    actorUserId: number | null;
}): Promise<void> {
    const existing = await db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, input.key))
        .limit(1);

    const oldValue = existing[0]?.value ?? null;

    await db
        .insert(appSettings)
        .values({
            settingKey: input.key,
            settingGroup: input.group,
            label: input.label,
            value: input.value,
            valueType: input.valueType,
            updatedBy: input.actorUserId,
        })
        .onDuplicateKeyUpdate({
            set: {
                settingGroup: input.group,
                label: input.label,
                value: input.value,
                valueType: input.valueType,
                updatedBy: input.actorUserId,
            },
        });

    if (input.actorUserId !== null) {
        await recordActivity({
            actorUserId: input.actorUserId,
            module: 'settings',
            action: 'update_setting',
            entityType: 'app_setting',
            entityId: input.key,
            summary: `Memperbarui pengaturan ${input.label} (${input.key})`,
            changes: { old: oldValue, new: input.value },
        });
    }
}

export interface FooterData {
    siteName: string;
    about: string | null;
    menuLinks: Array<{ label: string; href: string }>;
    contacts: Array<{ type: 'whatsapp' | 'email' | 'phone'; label: string; href: string; external: boolean }>;
    socials: Array<{ key: string; label: string; href: string }>;
    address: string | null;
    hours: string | null;
    mapsUrl: string | null;
    copyright: string;
}

export function isValidFooterMenuLine(line: string): boolean {
    if (!line.includes('|')) {
        return false;
    }
    const [label, href] = line.split('|', 2).map((part) => part.trim());
    return label !== '' && /^(\/|#|https?:\/\/|mailto:|tel:)/.test(href);
}

export function buildFooterFromMap(map: Record<string, string>): FooterData {
    const siteName = pickRequiredSetting(map, 'site_name');
    const menuRaw = pickOptionalSetting(map, 'footer_menu_links') ?? '';
    const menuLinks = menuRaw
        .split(/\r\n|\r|\n/)
        .map((line) => line.trim())
        .filter((line) => line !== '' && line.includes('|'))
        .map((line) => {
            const [label, href] = line.split('|', 2).map((part) => part.trim());
            return { label, href };
        })
        .filter((item) => item.label !== '' && item.href !== '');

    const contacts: FooterData['contacts'] = [];
    const wa = pickOptionalSetting(map, 'admin_whatsapp');
    if (wa) {
        const msg = pickOptionalSetting(map, 'contact_whatsapp_message');
        const href = `https://wa.me/${toWhatsappIntl(wa)}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
        contacts.push({ type: 'whatsapp', label: 'Chat WhatsApp', href, external: true });
    }
    const email = pickOptionalSetting(map, 'support_email');
    if (email) {
        contacts.push({ type: 'email', label: 'Email', href: `mailto:${email}`, external: false });
    }
    const phone = pickOptionalSetting(map, 'contact_phone');
    if (phone) {
        contacts.push({ type: 'phone', label: 'Telepon', href: `tel:${phone.replace(/[^0-9+]/g, '')}`, external: false });
    }

    const socials: FooterData['socials'] = [];
    for (const platform of SOCIAL_PLATFORMS) {
        const raw = pickOptionalSetting(map, `social_${platform.key}`);
        if (!raw) {
            continue;
        }
        const isFullUrl = raw.toLowerCase().startsWith('http://') || raw.toLowerCase().startsWith('https://');
        const href = isFullUrl ? raw : `${platform.base}${raw.replace(/^[@/]+/, '')}`;
        socials.push({ key: platform.key, label: platform.label, href });
    }

    const copyrightRaw = pickOptionalSetting(map, 'footer_copyright') ?? '';
    const copyright = copyrightRaw
        .replaceAll('{year}', String(new Date().getFullYear()))
        .replaceAll('{site_name}', siteName);

    return {
        siteName,
        about: pickOptionalSetting(map, 'footer_note'),
        menuLinks,
        contacts,
        socials,
        address: pickOptionalSetting(map, 'office_address'),
        hours: pickOptionalSetting(map, 'office_hours'),
        mapsUrl: pickOptionalSetting(map, 'office_maps_url'),
        copyright,
    };
}
