const ALLOWED_KINDS = new Set(['p', 'reel', 'tv']);
const CODE_PATTERN = /^[A-Za-z0-9_-]{5,32}$/;

export function parseInstagramEmbedUrl(raw: string): string | null {
    const trimmed = raw.trim();
    if (trimmed === '') {
        return null;
    }
    let parsed: URL;
    try {
        parsed = new URL(trimmed);
    } catch {
        return null;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (host !== 'instagram.com' && host !== 'www.instagram.com') {
        return null;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length < 2) {
        return null;
    }
    const kind = segments[0].toLowerCase();
    const code = segments[1];
    if (!ALLOWED_KINDS.has(kind) || !CODE_PATTERN.test(code)) {
        return null;
    }
    return `https://www.instagram.com/${kind}/${code}/embed/captioned`;
}

export function normalizeInstagramHandle(raw: string | null | undefined): string | null {
    if (!raw) {
        return null;
    }
    let value = raw.trim();
    if (value.startsWith('http://') || value.startsWith('https://')) {
        try {
            const parsed = new URL(value);
            if (parsed.hostname.toLowerCase().endsWith('instagram.com')) {
                value = parsed.pathname.split('/').filter(Boolean)[0] || '';
            }
        } catch {
            return null;
        }
    }
    const cleaned = value
        .replace(/^@+/, '')
        .split(/[/?#]/)[0]
        .replace(/[^A-Za-z0-9._]/g, '');
    return cleaned.length > 0 ? cleaned.slice(0, 60) : null;
}

export function buildInstagramProfileUrl(handle: string | null | undefined): string | null {
    const clean = normalizeInstagramHandle(handle);
    return clean ? `https://www.instagram.com/${clean}/` : null;
}

export function parseInstagramUrlList(raw: string, maxItems = 6): string[] {
    const lines = raw
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);
    const unique: string[] = [];
    for (const line of lines) {
        if (unique.length >= maxItems) {
            break;
        }
        const embed = parseInstagramEmbedUrl(line);
        if (embed && !unique.includes(embed)) {
            unique.push(embed);
        }
    }
    return unique;
}
