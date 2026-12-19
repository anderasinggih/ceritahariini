import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { convertStaticToDynamicQris, parseQrisTlv, qrisCrc16, validateStaticQris } from '@/lib/qris';
import {
    escapeCsvCell,
    formatRupiah,
    isIndonesianPhone,
    isReservedSlug,
    parseMapCoordinates,
    parseYouTubeId,
    slugify,
    toWhatsappIntl,
} from '@/lib/format';
import { buildFooterFromMap, isValidFooterMenuLine } from '@/lib/settings';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { buildDemoInvitation } from '@/lib/demo-content';
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@/lib/og-image';
import { buildGoogleCalendarUrl, buildIcsContent, buildMonthGrid } from '@/lib/calendar';
import { SEO_EVENT_PAGES, SEO_FEATURE_PAGES, SEO_GUIDE_PAGES, SEO_SERVICE_PAGES } from '@/lib/seo-content';
import { buildGuestWhatsappUrl, renderWaMessage } from '@/lib/wa-template';
import {
    buildInstagramProfileUrl,
    normalizeInstagramHandle,
    parseInstagramEmbedUrl,
    parseInstagramUrlList,
} from '@/lib/instagram';
import { STORY_CARD_HEIGHT, STORY_CARD_WIDTH } from '@/lib/story-card';
import { deleteUploadedFile, renderOgCoverJpeg, renderStoryCardJpeg, saveOptimizedImage } from '@/lib/media';

function buildSampleStaticQris(): string {
    const body =
        '000201' +
        '010211' +
        '26140010ID.CO.QRIS' +
        '52045499' +
        '5303360' +
        '5802ID' +
        '5915Cerita Hari Ini' +
        '6007Jakarta' +
        '6304';
    return body + qrisCrc16(body);
}

describe('QRIS EMVCo engine', () => {
    it('validates static QRIS and converts to dynamic QRIS with amount and valid CRC16', () => {
        const staticPayload = buildSampleStaticQris();
        const summary = validateStaticQris(staticPayload);

        expect(summary.merchantName).toBe('Cerita Hari Ini');
        expect(summary.merchantCity).toBe('Jakarta');
        expect(summary.pointOfInitiation).toBe('11');

        const dynamicPayload = convertStaticToDynamicQris(staticPayload, 149000);
        const items = parseQrisTlv(dynamicPayload);
        const map = new Map(items.map((item) => [item.tag, item.value]));

        expect(map.get('01')).toBe('12');
        expect(map.get('54')).toBe('149000');
        expect(map.get('63')).toBe(qrisCrc16(dynamicPayload.slice(0, -4)));
        expect(() => validateStaticQris(dynamicPayload)).not.toThrow();
    });

    it('rejects corrupted CRC16 or invalid amount', () => {
        const staticPayload = buildSampleStaticQris();
        const corrupted = staticPayload.slice(0, -4) + 'FFFF';

        expect(() => validateStaticQris(corrupted)).toThrow();
        expect(() => convertStaticToDynamicQris(staticPayload, 0)).toThrow();
        expect(() => convertStaticToDynamicQris(staticPayload, -5000)).toThrow();
    });
});

describe('Domain formatting and parsing helpers', () => {
    it('validates Indonesian phone numbers and converts to WhatsApp international format', () => {
        expect(isIndonesianPhone('081234567890')).toBe(true);
        expect(isIndonesianPhone('6281234567890')).toBe(false);
        expect(isIndonesianPhone('08123')).toBe(false);
        expect(toWhatsappIntl('0812-3456-7890')).toBe('6281234567890');
    });

    it('parses YouTube IDs across standard, short, embed, and shorts URLs', () => {
        expect(parseYouTubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
        expect(parseYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
        expect(parseYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=42')).toBe('dQw4w9WgXcQ');
        expect(parseYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
        expect(() => parseYouTubeId('https://example.com/not-youtube')).toThrow();
    });

    it('parses Google Maps coordinates and slugs cleanly', () => {
        expect(parseMapCoordinates('https://maps.google.com/?q=-6.2088,106.8456')).toEqual({
            lat: -6.2088,
            lng: 106.8456,
        });
        expect(parseMapCoordinates('-7.7956, 110.3695')).toEqual({
            lat: -7.7956,
            lng: 110.3695,
        });
        expect(slugify('Dinda & Raka 2026!')).toBe('dinda-raka-2026');
        expect(isReservedSlug('admin')).toBe(true);
        expect(isReservedSlug('dinda-raka')).toBe(false);
        expect(formatRupiah(149000)).toBe('Rp 149.000');
        expect(escapeCsvCell('A, "B"')).toBe('"A, ""B"""');
    });
});

describe('Footer settings builder', () => {
    it('builds clickable WhatsApp/email/phone links without exposing raw numbers as labels', () => {
        expect(isValidFooterMenuLine('Tema | /#tema')).toBe(true);
        expect(isValidFooterMenuLine('InvalidLineWithoutPipe')).toBe(false);
        expect(isValidFooterMenuLine('Bad | javascript:alert(1)')).toBe(false);

        const footer = buildFooterFromMap({
            site_name: 'Cerita Hari Ini',
            footer_note: 'Undangan online rapi.',
            footer_menu_links: 'Tema | /#tema\nPaket | /#paket',
            admin_whatsapp: '081234567890',
            contact_whatsapp_message: 'Halo admin',
            support_email: 'halo@ceritahariini.my.id',
            contact_phone: '081234567890',
            social_instagram: '@ceritahariini.id',
            office_address: 'Jl. Kemang Raya No. 12, Jakarta',
            office_hours: 'Senin - Minggu, 09.00 - 21.00 WIB',
            footer_copyright: '© {year} {site_name}.',
        });

        expect(footer.menuLinks).toHaveLength(2);
        expect(footer.contacts[0]).toEqual({
            type: 'whatsapp',
            label: 'Chat WhatsApp',
            href: 'https://wa.me/6281234567890?text=Halo%20admin',
            external: true,
        });
        expect(footer.contacts[0].label).not.toContain('0812');
        expect(footer.socials[0].href).toBe('https://instagram.com/ceritahariini.id');
        expect(footer.copyright).toContain('Cerita Hari Ini');
    });
});

describe('Password hashing', () => {
    it('hashes and verifies passwords with scrypt timing-safe check', () => {
        const hashed = hashPassword('AdminCeritaHari123!');
        expect(hashed).toContain(':');
        expect(verifyPassword('AdminCeritaHari123!', hashed)).toBe(true);
        expect(verifyPassword('WrongPassword!', hashed)).toBe(false);
    });
});

describe('Media Sharp pipeline & WhatsApp OG cover', () => {
    it('generates a full-fit dynamic JPEG OG cover with guest recipient card', async () => {
        const buffer = await renderOgCoverJpeg({
            title: 'Dinda & Raka',
            subtitle: 'Sabtu, 22 November 2026',
            eventLabel: 'Pernikahan',
            guestName: 'Budi Santoso',
            siteName: 'Cerita Hari Ini',
            imagePath: '/images/demo/wedding-crimson.jpg',
        });

        const meta = await sharp(buffer).metadata();
        expect(meta.format).toBe('jpeg');
        expect(meta.width).toBe(OG_IMAGE_WIDTH);
        expect(meta.height).toBe(OG_IMAGE_HEIGHT);
    });

    it('compresses and resizes uploaded images cleanly', async () => {
        const largePng = await sharp({
            create: { width: 2200, height: 1500, channels: 3, background: { r: 133, g: 27, b: 43 } },
        })
            .png()
            .toBuffer();

        const relPath = await saveOptimizedImage(largePng, 'test-tmp', 1000, 80);
        expect(relPath.startsWith('test-tmp/')).toBe(true);
        expect(relPath.endsWith('.jpg')).toBe(true);
        await deleteUploadedFile(relPath);
    });

    it('generates a 9:16 story card JPEG with theme display fonts', async () => {
        for (const styleToken of ['theme-crimson-ribbon', 'theme-emerald-silk', 'theme-rose-garden']) {
            const buffer = await renderStoryCardJpeg({
                title: 'Dinda & Raka',
                eventDateLabel: 'Sabtu, 22 November 2026',
                eventLabel: 'Pernikahan',
                guestName: 'Budi Santoso',
                sessionLabel: 'Resepsi 11.00 WIB',
                siteName: 'Cerita Hari Ini',
                styleToken,
                imagePath: '/images/demo/wedding-crimson.jpg',
            });

            const meta = await sharp(buffer).metadata();
            expect(meta.format).toBe('jpeg');
            expect(meta.width).toBe(STORY_CARD_WIDTH);
            expect(meta.height).toBe(STORY_CARD_HEIGHT);
        }
    });
});

describe('Demo invitation sections separation', () => {
    it('separates rsvp and wishes sections across all event types', () => {
        const baseTheme = {
            id: 1,
            name: 'Pita Merah',
            slug: 'pita-merah',
            styleToken: 'theme-crimson-ribbon',
            layoutStyle: 'editorial',
            openingVariant: 'envelope',
            overlayVariant: 'satin_ribbon',
            sectionOrderJson: null,
            slideBgMode: 'photo_alternate',
            ribbonVariant: 'bow_top',
            coverLayout: 'full_bleed',
            cardElevation: 'deep',
            animationVariant: 'fade_up',
            mapStyleVariant: 'crimson',
            navigationMode: 'scroll',
            previewImagePath: null,
        };

        for (const [code, name] of [
            ['wedding', 'Pernikahan'],
            ['birthday', 'Ulang Tahun'],
            ['aqiqah', 'Aqiqah & Khitanan'],
            ['general', 'Acara Umum'],
        ] as const) {
            const vm = buildDemoInvitation(baseTheme, { code, name }, 'Cerita Hari Ini', null);
            const keys = vm.sections.map((s) => s.sectionKey);
            expect(keys).toContain('rsvp');
            expect(keys).toContain('wishes');
            expect(keys.indexOf('wishes')).toBeGreaterThan(keys.indexOf('rsvp'));
            expect(vm.hasWished).toBe(false);
        }
    });
});

describe('Calendar reminder builder (.ics & Google Calendar)', () => {
    it('builds valid RFC 5545 ICS with H-1 reminder and WIB-to-UTC conversion', () => {
        const input = {
            uid: 'inv-1-ev-2@ceritahariini.my.id',
            title: 'Andera & Dewi',
            eventName: 'Akad Nikah',
            eventDate: '2026-12-25',
            startTime: '09:00',
            endTime: '11:00',
            venueName: 'Gedung Merdeka, Bandung',
            venueAddress: 'Jl. Asia Afrika No. 65',
            url: 'https://ceritahariini.my.id/andera-dewi',
        };

        const gcal = buildGoogleCalendarUrl(input);
        expect(gcal).toContain('https://calendar.google.com/calendar/render?');
        expect(gcal).toContain('20261225T020000Z');
        expect(gcal).toContain('20261225T040000Z');

        const ics = buildIcsContent(input);
        expect(ics).toContain('BEGIN:VCALENDAR');
        expect(ics).toContain('DTSTART:20261225T020000Z');
        expect(ics).toContain('DTEND:20261225T040000Z');
        expect(ics).toContain('TRIGGER:-P1D');
        expect(ics).toContain('Gedung Merdeka\\, Bandung');
        expect(ics).toContain('END:VCALENDAR');
    });

    it('builds monthly calendar grid starting Monday with highlighted event day', () => {
        const grid = buildMonthGrid('2026-12-25');
        expect(grid).not.toBeNull();
        expect(grid?.year).toBe(2026);
        expect(grid?.monthIndex).toBe(11);
        expect(grid?.eventDay).toBe(25);
        expect(grid?.days.length).toBe(31);
        expect(grid?.leadingEmpty).toBe(1);
        expect(buildMonthGrid('invalid')).toBeNull();
    });
});

describe('SEO hubs and reserved slugs integrity', () => {
    it('reserves all SEO hub prefixes and keeps slugs unique with metadata', () => {
        for (const reserved of ['layanan', 'tema', 'acara', 'fitur', 'fotografer', 'panduan', 'harga', 'faq', 'sitemap', 'robots']) {
            expect(isReservedSlug(reserved)).toBe(true);
        }

        const serviceSlugs = SEO_SERVICE_PAGES.map((s) => s.slug);
        expect(new Set(serviceSlugs).size).toBe(serviceSlugs.length);
        SEO_SERVICE_PAGES.forEach((s) => {
            expect(s.title.length).toBeGreaterThan(5);
            expect(s.metaDescription.length).toBeGreaterThan(20);
        });

        const eventSlugs = SEO_EVENT_PAGES.map((e) => e.slug);
        expect(new Set(eventSlugs).size).toBe(eventSlugs.length);
        SEO_EVENT_PAGES.forEach((e) => {
            expect(e.title.length).toBeGreaterThan(5);
            expect(e.metaDescription.length).toBeGreaterThan(20);
        });

        const featureSlugs = SEO_FEATURE_PAGES.map((f) => f.slug);
        expect(new Set(featureSlugs).size).toBe(featureSlugs.length);
        SEO_FEATURE_PAGES.forEach((f) => {
            expect(f.title.length).toBeGreaterThan(5);
            expect(f.metaDescription.length).toBeGreaterThan(20);
        });

        const guideSlugs = SEO_GUIDE_PAGES.map((g) => g.slug);
        expect(new Set(guideSlugs).size).toBe(guideSlugs.length);
        SEO_GUIDE_PAGES.forEach((g) => {
            expect(g.title.length).toBeGreaterThan(5);
            expect(g.metaDescription.length).toBeGreaterThan(20);
            expect(g.sections.length).toBeGreaterThan(0);
        });
    });
});

describe('WhatsApp guest share template helper', () => {
    it('renders Indonesian and legacy placeholders and builds wa.me URL', () => {
        const msg = renderWaMessage('Halo {nama_tamu}, acara {judul_acara} ({tanggal_acara}) di {link_undangan}', {
            guestName: 'Budi Santoso',
            eventTitle: 'Andera & Dewi',
            eventDateLabel: '25 Desember 2026',
            invitationUrl: 'https://ceritahariini.my.id/andera-dewi?g=budi',
        });
        expect(msg).toContain('Budi Santoso');
        expect(msg).toContain('Andera & Dewi');
        expect(msg).toContain('25 Desember 2026');
        expect(msg).toContain('https://ceritahariini.my.id/andera-dewi?g=budi');

        const url = buildGuestWhatsappUrl('081234567890', msg);
        expect(url.startsWith('https://wa.me/6281234567890?text=')).toBe(true);
    });
});

describe('Instagram portfolio embed helper', () => {
    it('parses valid Instagram post/reel URLs and rejects unsafe URLs', () => {
        expect(parseInstagramEmbedUrl('https://www.instagram.com/p/C12345AbCd/')).toBe(
            'https://www.instagram.com/p/C12345AbCd/embed/captioned',
        );
        expect(parseInstagramEmbedUrl('https://instagram.com/reel/XYZ987abc/?igsh=123')).toBe(
            'https://www.instagram.com/reel/XYZ987abc/embed/captioned',
        );
        expect(parseInstagramEmbedUrl('javascript:alert(1)')).toBeNull();
        expect(parseInstagramEmbedUrl('https://evil.example.com/p/ABC123/')).toBeNull();
        expect(normalizeInstagramHandle('@kala.visual')).toBe('kala.visual');
        expect(buildInstagramProfileUrl('https://instagram.com/kala.visual/')).toBe('https://www.instagram.com/kala.visual/');
        expect(parseInstagramUrlList('https://instagram.com/p/AAA111/\ninvalid\nhttps://instagram.com/reel/BBB222/')).toHaveLength(2);
    });
});
