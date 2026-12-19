export interface InvitationSectionView {
    sectionKey: string;
    title: string;
    isEnabled: boolean;
    sortOrder: number;
    contentJson: Record<string, string>;
}

export interface InvitationEventView {
    id: number;
    name: string;
    eventDate: string;
    startTime: string;
    endTime: string | null;
    venueName: string;
    venueAddress: string;
    mapUrl: string | null;
    latitude: number | null;
    longitude: number | null;
}

export interface InvitationGalleryView {
    id: number;
    imagePath: string;
    caption: string | null;
}

export interface InvitationGiftView {
    id: number;
    type: 'bank' | 'ewallet' | 'qris' | 'address';
    providerName: string;
    accountNumber: string;
    accountHolder: string;
    qrisImagePath: string | null;
}

export interface InvitationWishView {
    id: number;
    senderName: string;
    message: string;
    createdAt: string;
    reactionCounts: Record<string, number>;
    activeEmojis: string[];
}

export interface PublicInvitationViewModel {
    id: number;
    slug: string;
    title: string;
    eventDate: string | null;
    eventTypeCode: string;
    eventTypeName: string;
    isCoupleEvent: boolean;
    theme: {
        name: string;
        slug: string;
        styleToken: string;
        layoutStyle: string;
        openingVariant: string;
        overlayVariant: string;
        slideBgMode: string;
        ribbonVariant: string;
        coverLayout: string;
        cardElevation: string;
        animationVariant: string;
        mapStyleVariant: string;
        navigationMode: string;
        previewImagePath: string | null;
    };
    coverUrl: string | null;
    coverVideoUrl: string | null;
    audioUrl: string | null;
    youtubeVideoId: string | null;
    youtubeStartSeconds: number;
    slidePhotoPool: string[];
    sections: InvitationSectionView[];
    events: InvitationEventView[];
    galleries: InvitationGalleryView[];
    gifts: InvitationGiftView[];
    wishes: InvitationWishView[];
    hasWished: boolean;
    guest: {
        slugToken: string;
        name: string;
        quota: number;
        checkinToken: string;
    } | null;
    guestName: string | null;
    isPreview: boolean;
    isDemo: boolean;
    status: string;
    showBranding: boolean;
    allowRsvp: boolean;
    allowDigitalGift: boolean;
    allowQrCheckin: boolean;
    siteName: string;
}

export function cardPreviewForEventCode(code: string | null | undefined): {
    badge: string;
    title: string;
    subtitle: string;
} {
    switch (code) {
        case 'birthday':
            return { badge: 'Ulang Tahun', title: 'Nadia ke-25', subtitle: 'Makan Malam & Potong Kue' };
        case 'aqiqah':
            return { badge: 'Aqiqah & Khitanan', title: 'Muhammad Al-Fatih', subtitle: 'Tasyakuran & Doa Bersama' };
        case 'general':
            return { badge: 'Acara Umum', title: 'Silaturahmi Keluarga', subtitle: 'Agenda & Ramah Tamah' };
        default:
            return { badge: 'Pernikahan', title: 'Raka & Naya', subtitle: 'Akad & Resepsi' };
    }
}

export function buildDemoInvitation(
    theme: {
        id: number;
        name: string;
        slug: string;
        styleToken: string;
        layoutStyle: string;
        openingVariant: string;
        overlayVariant: string;
        sectionOrderJson: string[] | null;
        slideBgMode: string;
        ribbonVariant: string;
        coverLayout: string;
        cardElevation: string;
        animationVariant: string;
        mapStyleVariant: string;
        navigationMode: string;
        previewImagePath: string | null;
    },
    eventType: { code: string; name: string },
    siteName: string,
    guestNameOverride: string | null,
): PublicInvitationViewModel {
    const target = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);
    const isoDate = target.toISOString().slice(0, 10);
    const formattedDate = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(target);

    const coverUrl = theme.previewImagePath
        ? (theme.previewImagePath.startsWith('/') ? theme.previewImagePath : '/' + theme.previewImagePath)
        : '/images/demo/couple-editorial-1.jpg';

    const code = eventType.code || 'wedding';
    const isCouple = code === 'wedding';

    let title = 'Raka & Naya';
    let sections: InvitationSectionView[] = [];
    let events: InvitationEventView[] = [];
    let galleries: InvitationGalleryView[] = [];
    let gifts: InvitationGiftView[] = [];
    let wishes: InvitationWishView[] = [];

    if (code === 'birthday') {
        title = 'Ulang Tahun ke-25 Nadia';
        sections = [
            { sectionKey: 'cover', title: 'Sampul', isEnabled: true, sortOrder: 1, contentJson: { heading: 'Nadia ke-25', subheading: formattedDate, body: 'Yuk datang dan rayakan malam makan malam santai bersama teman-teman terdekat.' } },
            { sectionKey: 'hosts', title: 'Yang Berulang Tahun', isEnabled: true, sortOrder: 2, contentJson: { heading: 'Babak Baru Usia 25', body: 'Tidak terasa sudah sampai di tahun ke-25. Senang sekali bisa merayakannya bareng orang-orang tersayang.', primary_name: 'Nadia Putri', primary_detail: 'Dress code: Santai bernuansa krem atau merah marun', secondary_name: '', secondary_detail: '' } },
            { sectionKey: 'events', title: 'Waktu & Lokasi', isEnabled: true, sortOrder: 3, contentJson: { heading: 'Jadwal Acara' } },
            { sectionKey: 'gallery', title: 'Galeri', isEnabled: true, sortOrder: 4, contentJson: { heading: 'Momen Pilihan' } },
            { sectionKey: 'rsvp', title: 'Konfirmasi Kehadiran', isEnabled: true, sortOrder: 5, contentJson: { heading: 'Konfirmasi Kehadiran' } },
            { sectionKey: 'wishes', title: 'Ucapan & Doa', isEnabled: true, sortOrder: 6, contentJson: { heading: 'Kirim Ucapan Ulang Tahun' } },
            { sectionKey: 'closing', title: 'Penutup', isEnabled: true, sortOrder: 7, contentJson: { heading: 'Sampai Ketemu di Sana', body: 'Kehadiran kalian jadi kado paling menyenangkan di ulang tahun kali ini.' } },
        ];
        events = [
            { id: 1, name: 'Makan Malam & Potong Kue', eventDate: isoDate, startTime: '18:30', endTime: '21:30', venueName: 'Rumah Kaca Bistro', venueAddress: 'Jl. Riau No. 88, Bandung Wetan, Bandung', mapUrl: 'https://maps.google.com/?q=-6.9061230,107.6191230', latitude: -6.906123, longitude: 107.619123 },
        ];
        galleries = [
            { id: 1, imagePath: coverUrl, caption: 'Nadia Putri' },
            { id: 2, imagePath: '/images/demo/wedding-terracotta.jpg', caption: 'Makan Malam' },
        ];
        wishes = [
            { id: 1, senderName: 'Dinda Laras', message: 'Selamat ulang tahun Nad! Sehat selalu dan makin lancar semua rencananya.', createdAt: '1 jam lalu', reactionCounts: { love: 3, pray: 0, party: 2, clap: 1 }, activeEmojis: [] },
            { id: 2, senderName: 'Rizky Aditya', message: 'Happy 25th Nadia! Siap meramaikan malam minggu nanti.', createdAt: '4 jam lalu', reactionCounts: { love: 1, pray: 0, party: 3, clap: 0 }, activeEmojis: [] },
        ];
    } else if (code === 'aqiqah') {
        title = 'Muhammad Al-Fatih';
        sections = [
            { sectionKey: 'cover', title: 'Sampul', isEnabled: true, sortOrder: 1, contentJson: { heading: 'Muhammad Al-Fatih', subheading: 'Tasyakuran Aqiqah & Khitanan', body: 'Dengan memohon rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara syukuran putra kami.' } },
            { sectionKey: 'quote', title: 'Doa Anak Shalih', isEnabled: true, sortOrder: 2, contentJson: { heading: 'Doa untuk Putra Kami', subheading: 'Doa Aqiqah & Syukuran', body: 'Semoga Allah memberkahi anak ini, menjadikannya anak yang shalih, berbakti kepada orang tua, sehat selalu, dan bermanfaat bagi sesama.' } },
            { sectionKey: 'hosts', title: 'Keluarga', isEnabled: true, sortOrder: 3, contentJson: { heading: 'Putra Kami', body: 'Atas karunia dan amanah yang diberikan Allah SWT, kami menyelenggarakan tasyakuran untuk:', primary_name: 'Muhammad Al-Fatih', primary_detail: 'Putra pertama dari Bapak Fajar Pratama & Ibu Rina Lestari', secondary_name: '', secondary_detail: '' } },
            { sectionKey: 'events', title: 'Jadwal Acara', isEnabled: true, sortOrder: 4, contentJson: { heading: 'Waktu & Tempat' } },
            { sectionKey: 'rsvp', title: 'Konfirmasi Kehadiran', isEnabled: true, sortOrder: 5, contentJson: { heading: 'Konfirmasi Kehadiran' } },
            { sectionKey: 'wishes', title: 'Ucapan & Doa', isEnabled: true, sortOrder: 6, contentJson: { heading: 'Kirim Doa untuk Al-Fatih' } },
            { sectionKey: 'closing', title: 'Penutup', isEnabled: true, sortOrder: 7, contentJson: { heading: 'Wassalamualaikum Wr. Wb.', body: 'Kehadiran serta doa dari Bapak/Ibu/Saudara/i menjadi kebahagiaan besar bagi keluarga kami.' } },
        ];
        events = [
            { id: 1, name: 'Tasyakuran & Doa Bersama', eventDate: isoDate, startTime: '09:30', endTime: '12:30', venueName: 'Kediaman Keluarga Fajar Pratama', venueAddress: 'Jl. Setiabudi Indah Blok C No. 14, Bandung', mapUrl: 'https://maps.google.com/?q=-6.8632110,107.5939420', latitude: -6.863211, longitude: 107.593942 },
        ];
        galleries = [{ id: 1, imagePath: coverUrl, caption: 'Suasana Tasyakuran' }];
        wishes = [
            { id: 1, senderName: 'Ustadz Ahmad', message: 'Barakallahu fiikum. Semoga Muhammad Al-Fatih tumbuh menjadi anak shalih dan penyejuk hati orang tua.', createdAt: '2 jam lalu', reactionCounts: { love: 2, pray: 5, party: 0, clap: 0 }, activeEmojis: [] },
        ];
    } else if (code === 'general') {
        title = 'Silaturahmi Keluarga Besar';
        sections = [
            { sectionKey: 'cover', title: 'Sampul', isEnabled: true, sortOrder: 1, contentJson: { heading: 'Silaturahmi Keluarga Besar', subheading: formattedDate, body: 'Mengundang seluruh anggota keluarga dan kerabat untuk berkumpul dan makan siang bersama.' } },
            { sectionKey: 'hosts', title: 'Penyelenggara', isEnabled: true, sortOrder: 2, contentJson: { heading: 'Tuan Rumah', body: 'Acara ramah tamah tahunan ini diselenggarakan bersama oleh:', primary_name: 'Keluarga Besar H. Darmawan', primary_detail: 'Bandung, Jawa Barat', secondary_name: '', secondary_detail: '' } },
            { sectionKey: 'events', title: 'Agenda & Lokasi', isEnabled: true, sortOrder: 3, contentJson: { heading: 'Detail Agenda' } },
            { sectionKey: 'gallery', title: 'Galeri', isEnabled: true, sortOrder: 4, contentJson: { heading: 'Dokumentasi' } },
            { sectionKey: 'rsvp', title: 'Konfirmasi Kehadiran', isEnabled: true, sortOrder: 5, contentJson: { heading: 'Konfirmasi Kehadiran' } },
            { sectionKey: 'wishes', title: 'Ucapan & Pesan', isEnabled: true, sortOrder: 6, contentJson: { heading: 'Kirim Pesan Silaturahmi' } },
            { sectionKey: 'closing', title: 'Penutup', isEnabled: true, sortOrder: 7, contentJson: { heading: 'Terima Kasih', body: 'Besar harapan kami seluruh keluarga dapat meluangkan waktu untuk hadir dan bersilaturahmi.' } },
        ];
        events = [
            { id: 1, name: 'Ramah Tamah & Makan Siang', eventDate: isoDate, startTime: '10:00', endTime: '14:30', venueName: 'Paviliun Dago Atas', venueAddress: 'Jl. Ir. H. Juanda No. 210, Coblong, Bandung', mapUrl: 'https://maps.google.com/?q=-6.8732110,107.6214320', latitude: -6.873211, longitude: 107.621432 },
        ];
        galleries = [
            { id: 1, imagePath: coverUrl, caption: 'Lokasi Acara' },
            { id: 2, imagePath: '/images/demo/landing-hd-1.jpg', caption: 'Kumpul Keluarga' },
        ];
        wishes = [
            { id: 1, senderName: 'Om Hendri', message: 'InsyaAllah sekeluarga dari Jakarta hadir 4 orang. Sampai jumpa di Bandung!', createdAt: '2 jam lalu', reactionCounts: { love: 2, pray: 1, party: 0, clap: 1 }, activeEmojis: [] },
        ];
    } else {
        sections = [
            { sectionKey: 'cover', title: 'Sampul', isEnabled: true, sortOrder: 1, contentJson: { heading: 'Raka & Naya', subheading: formattedDate, body: 'Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Anda hadir di hari pernikahan kami.' } },
            { sectionKey: 'quote', title: 'Kutipan', isEnabled: true, sortOrder: 2, contentJson: { heading: '', subheading: 'QS. Ar-Rum: 21', body: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.' } },
            { sectionKey: 'hosts', title: 'Mempelai', isEnabled: true, sortOrder: 3, contentJson: { heading: 'Mempelai', body: 'Dengan penuh rasa syukur, kami bermaksud menyelenggarakan pernikahan putra dan putri kami.', primary_name: 'Raka Pratama', primary_detail: 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Dewi', secondary_name: 'Naya Putri', secondary_detail: 'Putri kedua dari Bapak Bambang Santoso & Ibu Sri Wahyuni' } },
            { sectionKey: 'events', title: 'Jadwal & Lokasi', isEnabled: true, sortOrder: 4, contentJson: { heading: 'Rangkaian Acara' } },
            { sectionKey: 'story', title: 'Kisah Kami', isEnabled: true, sortOrder: 5, contentJson: { heading: 'Dari Pertemuan Pertama', subheading: '2021 sampai 2026', body: 'Pertama kali bertemu di acara kampus di Bandung pada tahun 2021. Obrolan ringan perlahan tumbuh menjadi rasa saling percaya.\n\nSetelah melewati banyak cerita bersama keluarga kedua belah pihak, kami mantap melangkah ke babak baru kehidupan berdua.' } },
            { sectionKey: 'gallery', title: 'Galeri Foto', isEnabled: true, sortOrder: 6, contentJson: { heading: 'Galeri' } },
            { sectionKey: 'gifts', title: 'Tanda Kasih', isEnabled: true, sortOrder: 7, contentJson: { body: 'Kehadiran dan doa restu Anda sudah cukup bagi kami. Apabila ingin menyampaikan tanda kasih, dapat melalui rekening berikut.' } },
            { sectionKey: 'rsvp', title: 'Konfirmasi Kehadiran', isEnabled: true, sortOrder: 8, contentJson: { heading: 'Konfirmasi Kehadiran' } },
            { sectionKey: 'wishes', title: 'Ucapan & Doa', isEnabled: true, sortOrder: 9, contentJson: { heading: 'Ucapan & Doa Restu' } },
            { sectionKey: 'closing', title: 'Penutup', isEnabled: true, sortOrder: 10, contentJson: { heading: 'Terima Kasih', body: 'Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.' } },
        ];
        events = [
            { id: 1, name: 'Akad Nikah', eventDate: isoDate, startTime: '08:30', endTime: '10:00', venueName: 'Pendopo Ciumbuleuit', venueAddress: 'Jl. Ciumbuleuit No. 42, Cidadap, Bandung', mapUrl: 'https://maps.google.com/?q=-6.8794123,107.6048912', latitude: -6.8794123, longitude: 107.6048912 },
            { id: 2, name: 'Resepsi', eventDate: isoDate, startTime: '11:00', endTime: '14:00', venueName: 'Pendopo Ciumbuleuit', venueAddress: 'Jl. Ciumbuleuit No. 42, Cidadap, Bandung', mapUrl: 'https://maps.google.com/?q=-6.8794123,107.6048912', latitude: -6.8794123, longitude: 107.6048912 },
        ];
        galleries = [
            { id: 1, imagePath: coverUrl, caption: 'Raka & Naya' },
            { id: 2, imagePath: '/images/demo/landing-hd-1.jpg', caption: 'Momen Bersama' },
            { id: 3, imagePath: '/images/demo/landing-hd-2.jpg', caption: 'Potret Pilihan' },
            { id: 4, imagePath: '/images/demo/couple-editorial-1.jpg', caption: 'Detail Hari Bahagia' },
        ];
        gifts = [
            { id: 1, type: 'bank', providerName: 'Bank BCA', accountNumber: '7310294812', accountHolder: 'Raka Pratama', qrisImagePath: null },
            { id: 2, type: 'ewallet', providerName: 'GoPay', accountNumber: '081234567890', accountHolder: 'Naya Putri', qrisImagePath: null },
        ];
        wishes = [
            { id: 1, senderName: 'Budi Santoso', message: 'Selamat menempuh hidup baru Raka dan Naya, semoga lancar sampai hari acara.', createdAt: '3 jam lalu', reactionCounts: { love: 4, pray: 2, party: 1, clap: 0 }, activeEmojis: [] },
            { id: 2, senderName: 'Siti Rahma', message: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. InsyaAllah hadir.', createdAt: '7 jam lalu', reactionCounts: { love: 2, pray: 5, party: 0, clap: 1 }, activeEmojis: [] },
        ];
    }

    if (theme.sectionOrderJson && theme.sectionOrderJson.length > 0) {
        const orderMap = new Map(theme.sectionOrderJson.map((key, idx) => [key, idx]));
        sections.sort((a, b) => (orderMap.get(a.sectionKey) ?? 100 + a.sortOrder) - (orderMap.get(b.sectionKey) ?? 100 + b.sortOrder));
    }

    const slidePhotoPool = Array.from(new Set([coverUrl, ...galleries.map((g) => g.imagePath)]));

    return {
        id: 0,
        slug: `demo-${theme.slug}`,
        title,
        eventDate: isoDate,
        eventTypeCode: code,
        eventTypeName: eventType.name,
        isCoupleEvent: isCouple,
        theme,
        coverUrl,
        coverVideoUrl: null,
        audioUrl: null,
        youtubeVideoId: null,
        youtubeStartSeconds: 0,
        slidePhotoPool,
        sections,
        events,
        galleries,
        gifts,
        wishes,
        hasWished: false,
        guest: null,
        guestName: guestNameOverride || 'Budi Santoso',
        isPreview: true,
        isDemo: true,
        status: 'active',
        showBranding: true,
        allowRsvp: true,
        allowDigitalGift: gifts.length > 0,
        allowQrCheckin: true,
        siteName,
    };
}
