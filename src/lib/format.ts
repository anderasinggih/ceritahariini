const RESERVED_SLUGS = new Set([
    'acara',
    'admin',
    'api',
    'chat',
    'dashboard',
    'demo',
    'faq',
    'fitur',
    'fotografer',
    'harga',
    'icons',
    'images',
    'invitations',
    'layanan',
    'login',
    'logout',
    'manifest',
    'orders',
    'panduan',
    'preview',
    'register',
    'robots',
    'sitemap',
    'tema',
    'uploads',
]);

export function formatRupiah(amount: number): string {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(amount));
}

export function formatDateId(value: string | Date | null | undefined): string {
    if (!value) {
        return '';
    }
    const date = typeof value === 'string' ? new Date(value + (value.length === 10 ? 'T09:00:00' : '')) : value;
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function formatShortTime(value: string | Date | null | undefined): string {
    if (!value) {
        return '';
    }
    const date = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(date);
}

export function formatShortDate(value: string | Date | null | undefined): string {
    if (!value) {
        return '';
    }
    const date = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export function formatDateTimeId(value: string | Date | null | undefined): string {
    if (!value) {
        return '';
    }
    const date = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return `${formatShortDate(date)}, ${formatShortTime(date)} WIB`;
}

export function slugify(raw: string): string {
    return raw
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
}

export function isReservedSlug(slug: string): boolean {
    return RESERVED_SLUGS.has(slug.toLowerCase());
}

export function isIndonesianPhone(phone: string): boolean {
    return /^08[0-9]{8,13}$/.test(phone.trim());
}

export function toWhatsappIntl(phone: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    return digits.startsWith('0') ? '62' + digits.slice(1) : digits;
}

export function parseYouTubeId(input: string): string {
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
        return trimmed;
    }
    let parsed: URL;
    try {
        parsed = new URL(trimmed);
    } catch {
        throw new Error('Link YouTube tidak valid.');
    }
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
        const id = parsed.pathname.slice(1).split('/')[0];
        if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
            return id;
        }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
        const v = parsed.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
            return v;
        }
        const parts = parsed.pathname.split('/').filter(Boolean);
        if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
            return parts[1];
        }
    }
    throw new Error('ID video YouTube tidak ditemukan pada tautan tersebut.');
}

export function parseMapCoordinates(input: string | null | undefined): { lat: number; lng: number } | null {
    if (!input) {
        return null;
    }
    const patterns = [
        /@(-?\d+\.\d+),(-?\d+\.\d+)/,
        /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
        /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
        /^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/,
    ];
    for (const pattern of patterns) {
        const match = input.match(pattern);
        if (match) {
            const lat = Number(match[1]);
            const lng = Number(match[2]);
            if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                return { lat, lng };
            }
        }
    }
    return null;
}

export function mediaUrl(path: string | null | undefined): string | null {
    if (!path) {
        return null;
    }
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    if (path.startsWith('images/') || path.startsWith('uploads/')) {
        return '/' + path;
    }
    return '/uploads/' + path;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
}

export function resolvePublicAppUrl(headerStore?: { get(name: string): string | null }): string {
    const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (headerStore) {
        const rawHost = (headerStore.get('x-forwarded-host') || headerStore.get('host') || '').split(',')[0].trim();
        if (rawHost && !rawHost.startsWith('localhost') && !rawHost.startsWith('127.0.0.1')) {
            const proto = (headerStore.get('x-forwarded-proto') || 'https').split(',')[0].trim();
            return `${proto}://${rawHost}`;
        }
        if (rawHost && !envUrl) {
            return `http://${rawHost}`;
        }
    }
    return envUrl || 'https://ceritahariini.my.id';
}
