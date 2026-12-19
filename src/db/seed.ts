import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db, getPool } from './index';
import {
    appSettings,
    eventTypes,
    packages,
    promos,
    themes,
    users,
    type DefaultSectionSpec,
} from './schema';
import { hashPassword } from '../lib/auth';

const WEDDING_SECTIONS: DefaultSectionSpec[] = [
    { key: 'cover', title: 'Sampul', enabled: true },
    { key: 'quote', title: 'Kutipan', enabled: true },
    { key: 'hosts', title: 'Mempelai', enabled: true },
    { key: 'events', title: 'Jadwal Acara', enabled: true },
    { key: 'story', title: 'Cerita Singkat', enabled: true },
    { key: 'gallery', title: 'Galeri Foto', enabled: true },
    { key: 'gifts', title: 'Tanda Kasih', enabled: true },
    { key: 'rsvp', title: 'Konfirmasi Kehadiran', enabled: true },
    { key: 'wishes', title: 'Ucapan & Doa', enabled: true },
    { key: 'closing', title: 'Penutup', enabled: true },
];

const SIMPLE_SECTIONS: DefaultSectionSpec[] = [
    { key: 'cover', title: 'Sampul', enabled: true },
    { key: 'quote', title: 'Pembuka', enabled: true },
    { key: 'hosts', title: 'Tuan Rumah', enabled: true },
    { key: 'events', title: 'Jadwal Acara', enabled: true },
    { key: 'gallery', title: 'Galeri Foto', enabled: true },
    { key: 'rsvp', title: 'Konfirmasi Kehadiran', enabled: true },
    { key: 'wishes', title: 'Ucapan & Doa', enabled: true },
    { key: 'closing', title: 'Penutup', enabled: true },
];

async function seed(): Promise<void> {
    const existingAdmin = await db
        .select()
        .from(users)
        .where(eq(users.email, 'admin@ceritahari.id'))
        .limit(1);

    if (existingAdmin.length === 0) {
        await db.insert(users).values({
            name: 'Admin Cerita Hari Ini',
            email: 'admin@ceritahari.id',
            phone: '081200000001',
            passwordHash: hashPassword('AdminCeritaHari123!'),
            role: 'admin',
            isActive: true,
        });
    }

    const settingSeed = [
        { settingKey: 'site_name', settingGroup: 'branding', label: 'Nama Brand', value: 'Cerita Hari Ini', valueType: 'string' as const },
        { settingKey: 'site_tagline', settingGroup: 'branding', label: 'Tagline Singkat', value: 'Kabar bahagia untuk orang-orang tersayang.', valueType: 'string' as const },
        { settingKey: 'footer_note', settingGroup: 'branding', label: 'Deskripsi Singkat di Footer', value: 'Untuk hari pernikahan, ulang tahun, aqiqah, dan kumpul keluarga.', valueType: 'string' as const },
        { settingKey: 'hero_eyebrow', settingGroup: 'landing', label: 'Label Singkat Hero', value: 'Cerita Hari Ini', valueType: 'string' as const },
        { settingKey: 'hero_headline', settingGroup: 'landing', label: 'Judul Utama Hero', value: 'Bagikan kabar bahagiamu ke orang-orang tersayang.', valueType: 'string' as const },
        { settingKey: 'hero_subheadline', settingGroup: 'landing', label: 'Subjudul Hero', value: 'Pilih tema yang sesuai acaramu, tulis nama tiap tamu, lalu kirim satu tautan lewat WhatsApp. Jadwal, arah lokasi, dan ucapan hadir tersusun rapi di satu halaman.', valueType: 'text' as const },
        { settingKey: 'cta_primary_label', settingGroup: 'landing', label: 'Teks Tombol Utama', value: 'Buat Gratis', valueType: 'string' as const },
        { settingKey: 'cta_secondary_label', settingGroup: 'landing', label: 'Teks Tombol Sekunder', value: 'Lihat Tema', valueType: 'string' as const },
        { settingKey: 'landing_music_enabled', settingGroup: 'landing', label: 'Aktifkan Musik Latar Halaman Utama', value: '0', valueType: 'boolean' as const },
        { settingKey: 'landing_music_track_id', settingGroup: 'landing', label: 'Pilih Musik Latar Halaman Utama (Koleksi Admin)', value: '', valueType: 'string' as const },
        { settingKey: 'landing_youtube_url', settingGroup: 'landing', label: 'Link YouTube Musik Halaman Utama (Audio Saja)', value: '', valueType: 'string' as const },
        { settingKey: 'landing_youtube_start_seconds', settingGroup: 'landing', label: 'Mulai Musik YouTube Halaman Utama di Detik ke', value: '0', valueType: 'integer' as const },
        { settingKey: 'admin_whatsapp', settingGroup: 'contact', label: 'Nomor WhatsApp Admin', value: '081200000001', valueType: 'string' as const },
        { settingKey: 'contact_whatsapp_message', settingGroup: 'contact', label: 'Pesan Awal Chat WhatsApp (Opsional)', value: 'Halo, saya mau tanya soal undangan online.', valueType: 'string' as const },
        { settingKey: 'support_email', settingGroup: 'contact', label: 'Email Bantuan', value: 'halo@ceritahariini.my.id', valueType: 'string' as const },
        { settingKey: 'contact_phone', settingGroup: 'contact', label: 'Nomor Telepon Kantor (Opsional)', value: '', valueType: 'string' as const },
        { settingKey: 'office_address', settingGroup: 'footer', label: 'Alamat Kantor', value: 'Bandung, Jawa Barat', valueType: 'text' as const },
        { settingKey: 'office_hours', settingGroup: 'footer', label: 'Jam Layanan (Opsional)', value: 'Senin sampai Sabtu, 09.00 sampai 17.00 WIB', valueType: 'string' as const },
        { settingKey: 'office_maps_url', settingGroup: 'footer', label: 'Link Google Maps Kantor (Opsional)', value: '', valueType: 'string' as const },
        { settingKey: 'footer_menu_links', settingGroup: 'footer', label: 'Menu Footer (satu per baris: Nama | Alamat)', value: 'Tema | /#tema\nFitur | /#fitur\nPilihan Isi | /#harga\nPertanyaan Umum | /#faq\nMasuk | /login\nDaftar | /register', valueType: 'text' as const },
        { settingKey: 'footer_copyright', settingGroup: 'footer', label: 'Teks Hak Cipta (bisa pakai {year} dan {site_name})', value: '© {year} {site_name}. Semua hak dilindungi.', valueType: 'string' as const },
        { settingKey: 'social_instagram', settingGroup: 'social', label: 'Instagram (Opsional)', value: 'ceritahariini', valueType: 'string' as const },
        { settingKey: 'social_tiktok', settingGroup: 'social', label: 'TikTok (Opsional)', value: 'ceritahariini', valueType: 'string' as const },
        { settingKey: 'social_facebook', settingGroup: 'social', label: 'Facebook (Opsional)', value: '', valueType: 'string' as const },
        { settingKey: 'social_youtube', settingGroup: 'social', label: 'YouTube (Opsional)', value: '', valueType: 'string' as const },
        { settingKey: 'social_x', settingGroup: 'social', label: 'X atau Twitter (Opsional)', value: '', valueType: 'string' as const },
        { settingKey: 'order_expiry_hours', settingGroup: 'checkout', label: 'Batas Waktu Pembayaran (Jam)', value: '24', valueType: 'integer' as const },
        { settingKey: 'invitation_active_days', settingGroup: 'checkout', label: 'Masa Aktif Undangan (Hari, 0 = Selamanya)', value: '365', valueType: 'integer' as const },
        { settingKey: 'qris_unique_code_enabled', settingGroup: 'checkout', label: 'Aktifkan Kode Unik QRIS', value: '1', valueType: 'boolean' as const },
        { settingKey: 'qris_unique_code_min', settingGroup: 'checkout', label: 'Kode Unik Minimal', value: '11', valueType: 'integer' as const },
        { settingKey: 'qris_unique_code_max', settingGroup: 'checkout', label: 'Kode Unik Maksimal', value: '299', valueType: 'integer' as const },
        { settingKey: 'wa_share_template', settingGroup: 'invitation', label: 'Template Pesan Kirim WhatsApp Tamu', value: 'Halo {guest_name},\n\nKami mengundang Anda untuk hadir di acara {event_title}.\n\nDetail jadwal dan konfirmasi kehadiran dapat dibuka melalui tautan berikut:\n{invitation_url}\n\nTerima kasih.', valueType: 'text' as const },
    ];

    for (const item of settingSeed) {
        await db
            .insert(appSettings)
            .values(item)
            .onDuplicateKeyUpdate({ set: { label: item.label, settingGroup: item.settingGroup, valueType: item.valueType } });
    }

    const eventTypeSeed = [
        { code: 'wedding', name: 'Pernikahan', slug: 'pernikahan', description: 'Akad, resepsi, galeri foto, amplop digital, dan konfirmasi tamu.', defaultSectionsJson: WEDDING_SECTIONS, isActive: true, sortOrder: 1 },
        { code: 'birthday', name: 'Ulang Tahun', slug: 'ulang-tahun', description: 'Acara ulang tahun anak atau dewasa lengkap dengan peta dan RSVP.', defaultSectionsJson: SIMPLE_SECTIONS, isActive: true, sortOrder: 2 },
        { code: 'aqiqah', name: 'Aqiqah & Khitanan', slug: 'aqiqah-khitanan', description: 'Tasyakuran aqiqah, khitanan, dan doa bersama keluarga.', defaultSectionsJson: SIMPLE_SECTIONS, isActive: true, sortOrder: 3 },
        { code: 'general', name: 'Acara Umum', slug: 'acara-umum', description: 'Silaturahmi, arisan, rapat, atau kumpul komunitas.', defaultSectionsJson: SIMPLE_SECTIONS, isActive: true, sortOrder: 4 },
    ];

    for (const et of eventTypeSeed) {
        await db
            .insert(eventTypes)
            .values(et)
            .onDuplicateKeyUpdate({
                set: {
                    name: et.name,
                    description: et.description,
                    defaultSectionsJson: et.defaultSectionsJson,
                    sortOrder: et.sortOrder,
                },
            });
    }

    const etRows = await db.select().from(eventTypes);
    const etMap = new Map(etRows.map((row) => [row.code, row.id]));

    const themeSeed = [
        { code: 'crimson-ribbon', name: 'Pita Merah', slug: 'pita-merah', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/couple-editorial-1.jpg', styleToken: 'theme-crimson-ribbon', layoutStyle: 'editorial', openingVariant: 'envelope', overlayVariant: 'satin_ribbon', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'bow_top', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'fade_up', mapStyleVariant: 'crimson', basePrice: 99000, strikePrice: 149000, photoPrice: 29000, videoPrice: 49000, sortOrder: 1 },
        { code: 'ivory-silk', name: 'Sutra Gading', slug: 'sutra-gading', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-krem.jpg', styleToken: 'theme-ivory-silk', layoutStyle: 'editorial', openingVariant: 'petal_veil', overlayVariant: 'falling_petals', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'wax_seal', coverLayout: 'arch_frame', cardElevation: 'soft', animationVariant: 'fade_up', mapStyleVariant: 'warm', basePrice: 149000, strikePrice: 199000, photoPrice: 29000, videoPrice: 49000, sortOrder: 2 },
        { code: 'koran-pernikahan', name: 'Koran Edisi Khusus', slug: 'koran-pernikahan', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-espresso.jpg', styleToken: 'theme-newspaper', layoutStyle: 'newspaper', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'quote', 'hosts', 'story', 'events', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'editorial_clean', ribbonVariant: 'none', coverLayout: 'editorial_card', cardElevation: 'flat_hairline', animationVariant: 'fade_up', mapStyleVariant: 'news', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 3 },
        { code: 'boarding-pass', name: 'Tiket Bahagia', slug: 'boarding-pass', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-navy.jpg', styleToken: 'theme-boarding', layoutStyle: 'boarding_pass', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'events', 'hosts', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'bookmark', coverLayout: 'editorial_card', cardElevation: 'deep', animationVariant: 'slide_soft', mapStyleVariant: 'crimson', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 4 },
        { code: 'nikahflix', name: 'Nikahflix', slug: 'nikahflix', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-cinema.jpg', styleToken: 'theme-nikahflix', layoutStyle: 'netflix', openingVariant: 'cinema_intro', overlayVariant: 'film_grain', sectionOrderJson: ['cover', 'hosts', 'events', 'story', 'gallery', 'quote', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_full', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'gentle_scale', mapStyleVariant: 'dark', basePrice: 169000, strikePrice: 229000, photoPrice: 39000, videoPrice: 59000, sortOrder: 5 },
        { code: 'playlist-cinta', name: 'Playlist Cinta', slug: 'playlist-cinta', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-music.jpg', styleToken: 'theme-playlist-cinta', layoutStyle: 'spotify', openingVariant: 'music_card', overlayVariant: 'equalizer', sectionOrderJson: ['cover', 'quote', 'events', 'hosts', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'editorial_card', cardElevation: 'deep', animationVariant: 'fade_up', mapStyleVariant: 'dark', basePrice: 159000, strikePrice: 219000, photoPrice: 39000, videoPrice: 59000, sortOrder: 6 },
        { code: 'editorial-ivory', name: 'Krem Klasik', slug: 'krem-klasik', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-krem.jpg', styleToken: 'theme-editorial-ivory', layoutStyle: 'editorial', openingVariant: 'envelope', overlayVariant: 'satin_ribbon', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'wax_seal', coverLayout: 'arch_frame', cardElevation: 'soft', animationVariant: 'fade_up', mapStyleVariant: 'warm', basePrice: 99000, strikePrice: 149000, photoPrice: 29000, videoPrice: 49000, sortOrder: 7 },
        { code: 'botanical-sage', name: 'Zaitun Taman', slug: 'zaitun-taman', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-zaitun.jpg', styleToken: 'theme-botanical-sage', layoutStyle: 'editorial', openingVariant: 'petal_veil', overlayVariant: 'falling_petals', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'bow_top', coverLayout: 'arch_frame', cardElevation: 'soft', animationVariant: 'gentle_scale', mapStyleVariant: 'olive', basePrice: 99000, strikePrice: 149000, photoPrice: 29000, videoPrice: 49000, sortOrder: 8 },
        { code: 'emerald-silk', name: 'Zamrud Malam', slug: 'zamrud-malam', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-emerald.jpg', styleToken: 'theme-emerald-silk', layoutStyle: 'editorial', openingVariant: 'ribbon_curtain', overlayVariant: 'satin_ribbon', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_full', ribbonVariant: 'corner_satin', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'fade_up', mapStyleVariant: 'dark', basePrice: 169000, strikePrice: 229000, photoPrice: 39000, videoPrice: 59000, sortOrder: 9 },
        { code: 'tasyakuran-safa', name: 'Tasyakuran Safa', slug: 'tasyakuran-safa', eventTypeId: etMap.get('aqiqah') ?? null, previewImagePath: 'images/demo/wedding-krem.jpg', styleToken: 'theme-botanical-sage', layoutStyle: 'tasyakuran', openingVariant: 'envelope', overlayVariant: 'satin_ribbon', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'rsvp', 'wishes', 'closing'], slideBgMode: 'editorial_clean', ribbonVariant: 'bow_top', coverLayout: 'arch_frame', cardElevation: 'soft', animationVariant: 'fade_up', mapStyleVariant: 'olive', basePrice: 89000, strikePrice: 129000, photoPrice: 25000, videoPrice: 45000, sortOrder: 10 },
        { code: 'kartu-pesta', name: 'Kartu Pesta', slug: 'kartu-pesta', eventTypeId: etMap.get('birthday') ?? null, previewImagePath: 'images/demo/wedding-rose.jpg', styleToken: 'theme-dusty-rose', layoutStyle: 'party_poster', openingVariant: 'petal_veil', overlayVariant: 'falling_petals', sectionOrderJson: ['cover', 'hosts', 'events', 'gallery', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'bow_top', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'gentle_scale', mapStyleVariant: 'rose', basePrice: 89000, strikePrice: 129000, photoPrice: 25000, videoPrice: 45000, sortOrder: 11 },
        { code: 'dusty-rose', name: 'Mawar Debu', slug: 'mawar-debu', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-rose.jpg', styleToken: 'theme-dusty-rose', layoutStyle: 'editorial', openingVariant: 'petal_veil', overlayVariant: 'falling_petals', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'bow_top', coverLayout: 'arch_frame', cardElevation: 'soft', animationVariant: 'fade_up', mapStyleVariant: 'rose', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 12 },
        { code: 'ruang-temu', name: 'Ruang Temu', slug: 'ruang-temu', eventTypeId: etMap.get('general') ?? null, previewImagePath: 'images/demo/wedding-navy.jpg', styleToken: 'theme-porcelain-navy', layoutStyle: 'minimal_event', openingVariant: 'ribbon_curtain', overlayVariant: 'none', sectionOrderJson: ['cover', 'hosts', 'events', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'corner_satin', coverLayout: 'editorial_card', cardElevation: 'deep', animationVariant: 'slide_soft', mapStyleVariant: 'navy', basePrice: 89000, strikePrice: 129000, photoPrice: 25000, videoPrice: 45000, sortOrder: 13 },
        { code: 'terracotta-dusk', name: 'Terakota Senja', slug: 'terracotta-senja', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-terracotta.jpg', styleToken: 'theme-terracotta-dusk', layoutStyle: 'editorial', openingVariant: 'petal_veil', overlayVariant: 'falling_petals', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'wax_seal', coverLayout: 'arch_frame', cardElevation: 'deep', animationVariant: 'fade_up', mapStyleVariant: 'warm', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 14 },
        { code: 'monochrome-ink', name: 'Coklat Espresso', slug: 'coklat-espresso', eventTypeId: etMap.get('general') ?? null, previewImagePath: 'images/demo/wedding-espresso.jpg', styleToken: 'theme-monochrome-ink', layoutStyle: 'minimal_event', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'events', 'hosts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'corner_satin', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'fade_up', mapStyleVariant: 'dark', basePrice: 149000, strikePrice: 199000, photoPrice: 29000, videoPrice: 49000, sortOrder: 15 },
        { code: 'retro-kaset', name: 'Retro Kaset', slug: 'retro-kaset', eventTypeId: etMap.get('birthday') ?? null, previewImagePath: 'images/demo/wedding-terracotta.jpg', styleToken: 'theme-retro', layoutStyle: 'retro', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'hosts', 'events', 'gallery', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'editorial_card', cardElevation: 'flat_hairline', animationVariant: 'slide_soft', mapStyleVariant: 'warm', basePrice: 119000, strikePrice: 169000, photoPrice: 29000, videoPrice: 49000, sortOrder: 16 },
        { code: 'hitam-putih', name: 'Hitam Putih', slug: 'hitam-putih', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-krem.jpg', styleToken: 'theme-bw', layoutStyle: 'mono', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'quote', 'hosts', 'gallery', 'events', 'story', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'flat_hairline', animationVariant: 'fade_up', mapStyleVariant: 'dark', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 17 },
        { code: 'merah-hitam', name: 'Merah Hitam', slug: 'merah-hitam', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-crimson.jpg', styleToken: 'theme-redblack', layoutStyle: 'red_black', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'events', 'hosts', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'slide_soft', mapStyleVariant: 'dark', basePrice: 149000, strikePrice: 199000, photoPrice: 29000, videoPrice: 49000, sortOrder: 18 },
        { code: 'taman-mawar', name: 'Taman Mawar', slug: 'taman-mawar', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-rose.jpg', styleToken: 'theme-rose-garden', layoutStyle: 'rose_garden', openingVariant: 'petal_veil', overlayVariant: 'falling_petals', sectionOrderJson: ['cover', 'quote', 'hosts', 'story', 'events', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'bow_top', coverLayout: 'arch_frame', cardElevation: 'soft', animationVariant: 'fade_up', mapStyleVariant: 'rose', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 19 },
        { code: 'hutan-alam', name: 'Hutan Alam', slug: 'hutan-alam', eventTypeId: etMap.get('general') ?? null, previewImagePath: 'images/demo/wedding-zaitun.jpg', styleToken: 'theme-forest', layoutStyle: 'forest', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'hosts', 'events', 'gallery', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'soft', animationVariant: 'gentle_scale', mapStyleVariant: 'olive', basePrice: 99000, strikePrice: 149000, photoPrice: 29000, videoPrice: 49000, sortOrder: 20 },
        { code: 'ombak-laut', name: 'Ombak Laut', slug: 'ombak-laut', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-navy.jpg', styleToken: 'theme-ocean', layoutStyle: 'ocean', openingVariant: 'envelope', overlayVariant: 'none', sectionOrderJson: ['cover', 'quote', 'hosts', 'events', 'story', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'soft', animationVariant: 'gentle_scale', mapStyleVariant: 'navy', basePrice: 129000, strikePrice: 179000, photoPrice: 29000, videoPrice: 49000, sortOrder: 21 },
        { code: 'photobooth-strip', name: 'Photobooth Strip', slug: 'photobooth', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/landing-hd-2.jpg', styleToken: 'theme-photobooth', layoutStyle: 'photobooth', openingVariant: 'camera_shutter', overlayVariant: 'photo_strips', sectionOrderJson: ['cover', 'hosts', 'gallery', 'story', 'events', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'editorial_clean', ribbonVariant: 'none', coverLayout: 'editorial_card', cardElevation: 'deep', animationVariant: 'gentle_scale', mapStyleVariant: 'crimson', basePrice: 139000, strikePrice: 189000, photoPrice: 29000, videoPrice: 49000, sortOrder: 22 },
        { code: 'panggung-3d', name: 'Panggung 3D', slug: 'panggung-3d', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/landing-hd-1.jpg', styleToken: 'theme-stage-3d', layoutStyle: 'stage_3d', openingVariant: 'stage_gate_3d', overlayVariant: 'spatial_grid', sectionOrderJson: ['cover', 'hosts', 'gallery', 'story', 'events', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_alternate', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'gentle_scale', mapStyleVariant: 'dark', basePrice: 179000, strikePrice: 249000, photoPrice: 39000, videoPrice: 59000, sortOrder: 23 },
        { code: 'velocity-3d', name: '3D Velocity', slug: 'velocity-3d', eventTypeId: etMap.get('wedding') ?? null, previewImagePath: 'images/demo/wedding-crimson.jpg', styleToken: 'theme-velocity-3d', layoutStyle: 'velocity_3d', openingVariant: 'velocity_dolly', overlayVariant: 'velocity_lines', sectionOrderJson: ['cover', 'quote', 'hosts', 'story', 'events', 'gallery', 'gifts', 'rsvp', 'wishes', 'closing'], slideBgMode: 'photo_full', ribbonVariant: 'none', coverLayout: 'full_bleed', cardElevation: 'deep', animationVariant: 'slide_soft', mapStyleVariant: 'dark', basePrice: 179000, strikePrice: 249000, photoPrice: 39000, videoPrice: 59000, sortOrder: 24 },
    ];

    for (const theme of themeSeed) {
        await db
            .insert(themes)
            .values({ ...theme, isActive: true })
            .onDuplicateKeyUpdate({
                set: {
                    name: theme.name,
                    slug: theme.slug,
                    eventTypeId: theme.eventTypeId,
                    previewImagePath: theme.previewImagePath,
                    styleToken: theme.styleToken,
                    layoutStyle: theme.layoutStyle,
                    openingVariant: theme.openingVariant,
                    overlayVariant: theme.overlayVariant,
                    sectionOrderJson: theme.sectionOrderJson,
                    slideBgMode: theme.slideBgMode,
                    ribbonVariant: theme.ribbonVariant,
                    coverLayout: theme.coverLayout,
                    cardElevation: theme.cardElevation,
                    animationVariant: theme.animationVariant,
                    mapStyleVariant: theme.mapStyleVariant,
                    basePrice: theme.basePrice,
                    strikePrice: theme.strikePrice,
                    photoPrice: theme.photoPrice,
                    videoPrice: theme.videoPrice,
                    sortOrder: theme.sortOrder,
                },
            });
    }

    const packageSeed = [
        { code: 'dasar', name: 'Dasar', slug: 'dasar', tagline: 'Cocok untuk acara kecil sampai 100 tamu dan 15 foto galeri.', price: 49000, activeDays: 90, maxGuests: 100, maxGalleryPhotos: 15, allowCustomMusic: false, allowYoutubeMusic: true, allowCoverVideo: false, allowRsvp: true, allowDigitalGift: true, allowQrCheckin: false, removeBranding: false, isFeatured: false, isActive: true, sortOrder: 1 },
        { code: 'lengkap', name: 'Lengkap', slug: 'lengkap', tagline: 'Pas untuk resepsi dengan 30 foto galeri, musik YouTube, dan musik sendiri.', price: 99000, activeDays: 180, maxGuests: 500, maxGalleryPhotos: 30, allowCustomMusic: true, allowYoutubeMusic: true, allowCoverVideo: false, allowRsvp: true, allowDigitalGift: true, allowQrCheckin: false, removeBranding: true, isFeatured: true, isActive: true, sortOrder: 2 },
        { code: 'prioritas', name: 'Prioritas', slug: 'prioritas', tagline: 'Semua tema terbuka, 60 foto galeri, video sampul looping, tamu tanpa batas, dan check-in QR.', price: 169000, activeDays: null, maxGuests: null, maxGalleryPhotos: 60, allowCustomMusic: true, allowYoutubeMusic: true, allowCoverVideo: true, allowRsvp: true, allowDigitalGift: true, allowQrCheckin: true, removeBranding: true, isFeatured: false, isActive: true, sortOrder: 3 },
    ];

    for (const pkg of packageSeed) {
        await db
            .insert(packages)
            .values(pkg)
            .onDuplicateKeyUpdate({
                set: {
                    name: pkg.name,
                    tagline: pkg.tagline,
                    price: pkg.price,
                    maxGalleryPhotos: pkg.maxGalleryPhotos,
                    sortOrder: pkg.sortOrder,
                },
            });
    }

    await db
        .insert(promos)
        .values({
            code: 'CERITA20',
            name: 'Diskon Pembukaan',
            description: 'Potongan 20% untuk semua paket undangan.',
            discountType: 'percent',
            discountValue: 20,
            minOrderAmount: 0,
            maxDiscountAmount: 50000,
            usageLimit: 500,
            usedCount: 0,
            isActive: true,
        })
        .onDuplicateKeyUpdate({ set: { name: 'Diskon Pembukaan' } });

    console.log('Seed Cerita Hari Ini (MySQL) selesai: 1 admin, 31 settings, 4 event types, 23 themes, 3 packages, 1 promo.');
}

seed()
    .then(() => getPool().end())
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });
