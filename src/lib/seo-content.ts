export interface SeoFaqItem {
    q: string;
    a: string;
}

export interface SeoEventPage {
    slug: string;
    name: string;
    eventTypeCode: 'wedding' | 'birthday' | 'aqiqah' | 'general';
    title: string;
    metaDescription: string;
    intro: string;
    highlights: string[];
    sectionsPreview: string[];
    faqs: SeoFaqItem[];
}

export interface SeoFeaturePage {
    slug: string;
    name: string;
    title: string;
    metaDescription: string;
    intro: string;
    benefits: string[];
    howItWorks: string[];
    faqs: SeoFaqItem[];
}

export interface SeoGuidePage {
    slug: string;
    title: string;
    metaDescription: string;
    category: string;
    readMinutes: number;
    intro: string;
    sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
    relatedEventSlug: string;
}

export interface SeoServicePage {
    slug: string;
    name: string;
    title: string;
    metaDescription: string;
    intro: string;
    deliverables: string[];
    idealFor: string[];
    relatedEventSlug: string;
    faqs: SeoFaqItem[];
}

export const SEO_APP_URL = (process.env.APP_URL || 'https://ceritahariini.my.id').replace(/\/$/, '');

export const SEO_EVENT_PAGES: SeoEventPage[] = [
    {
        slug: 'pernikahan',
        name: 'Pernikahan',
        eventTypeCode: 'wedding',
        title: 'Undangan Pernikahan Online Elegan & Ringan',
        metaDescription: 'Buat undangan pernikahan online dengan nama tiap tamu, RSVP, tiket QR check-in, Kartu Story 9:16, dan pengingat kalender H-1.',
        intro: 'Sapa keluarga dan teman dekat lewat satu tautan undangan pernikahan yang rapi di HP, lengkap dengan peta lokasi, daftar tamu, dan konfirmasi kehadiran.',
        highlights: [
            'Nama tamu tampil otomatis di sampul dan preview link WhatsApp.',
            'Jadwal akad dan resepsi rapi dengan kalender bulanan dan tombol Google Calendar.',
            'Tamu bisa langsung simpan Kartu Story 9:16 setelah konfirmasi hadir.',
            'Scan QR check-in di lokasi acara untuk mendata tamu lebih cepat.',
        ],
        sectionsPreview: ['Sampul & nama tamu', 'Kutipan / ayat', 'Profil mempelai', 'Jadwal & peta lokasi', 'Kisah perjalanan', 'Galeri foto', 'Tanda kasih', 'RSVP & ucapan doa'],
        faqs: [
            { q: 'Apakah bisa mengganti tema setelah draft dibuat?', a: 'Bisa. Tema tetap bisa diganti langsung dari halaman editor sebelum undangan diaktifkan.' },
            { q: 'Apakah tamu perlu menginstal aplikasi?', a: 'Tidak perlu. Undangan terbuka langsung di browser HP dari tautan WhatsApp.' },
        ],
    },
    {
        slug: 'lamaran',
        name: 'Lamaran',
        eventTypeCode: 'wedding',
        title: 'Undangan Lamaran Online Simpel & Hangat',
        metaDescription: 'Susun undangan lamaran atau tunangan digital yang rapi dengan jadwal acara, lokasi Google Maps, dan RSVP kehadiran tamu.',
        intro: 'Acara lamaran biasanya intim dan melibatkan keluarga besar dua pihak. Satu tautan undangan online membantu semua tamu tahu waktu, alamat, dan detail acara tanpa chat berulang.',
        highlights: [
            'Tampilan hangat dan ringan untuk dikirim ke grup keluarga besar.',
            'Konfirmasi jumlah tamu yang hadir agar persiapan konsumsi lebih terukur.',
            'Simpan ke kalender dengan pengingat otomatis H-1.',
        ],
        sectionsPreview: ['Sampul pasangan', 'Pesan keluarga', 'Jadwal & lokasi', 'Galeri foto', 'RSVP & doa restu'],
        faqs: [
            { q: 'Apakah bisa tanpa foto?', a: 'Bisa. Kamu bisa memilih paket dasar tanpa foto agar tetap rapi dan hemat.' },
        ],
    },
    {
        slug: 'ulang-tahun',
        name: 'Ulang Tahun',
        eventTypeCode: 'birthday',
        title: 'Undangan Ulang Tahun Digital Praktis untuk Semua Usia',
        metaDescription: 'Buat undangan ulang tahun online untuk anak maupun dewasa dengan tema seru, RSVP, lokasi acara, dan Kartu Story siap bagikan.',
        intro: 'Baik untuk pesta anak, sweet seventeen, maupun makan malam ulang tahun dewasa, undangan digital memudahkan teman dan keluarga langsung menyimpan tanggal dan lokasi.',
        highlights: [
            'Pilihan tema ceria hingga editorial modern sesuai karakter acara.',
            'Tamu bisa konfirmasi kehadiran dan menulis ucapan langsung dari HP.',
            'Bagikan ke grup WhatsApp dengan preview gambar dan nama penerima.',
        ],
        sectionsPreview: ['Sampul ulang tahun', 'Sambutan tuan rumah', 'Jadwal & dress code', 'Galeri momen', 'RSVP & ucapan'],
        faqs: [
            { q: 'Apakah cocok untuk ulang tahun anak?', a: 'Cocok. Kamu bisa menulis info dress code, lokasi acara, dan konfirmasi jumlah tamu yang datang.' },
        ],
    },
    {
        slug: 'aqiqah',
        name: 'Aqiqah',
        eventTypeCode: 'aqiqah',
        title: 'Undangan Aqiqah Digital Sopan & Rapi',
        metaDescription: 'Buat undangan aqiqah online lengkap dengan doa, nama buah hati, jadwal acara, peta lokasi, dan konfirmasi kehadiran tamu.',
        intro: 'Kabarkan rasa syukur atas kelahiran buah hati dengan undangan aqiqah yang sopan, mudah dibaca orang tua maupun kerabat muda.',
        highlights: [
            'Format tulisan rapi dan nyaman dibaca di layar HP.',
            'Dilengkapi doa, informasi waktu makan bersama, dan rute Google Maps.',
            'Daftar tamu dan RSVP membantu memastikan kesiapan tempat dan hidangan.',
        ],
        sectionsPreview: ['Sampul buah hati', 'Doa & sambutan orang tua', 'Profil anak', 'Jadwal & lokasi', 'Ucapan & doa'],
        faqs: [
            { q: 'Apakah bisa menampilkan doa khusus?', a: 'Bisa. Bagian kutipan dan sambutan bisa diedit bebas sesuai kalimat keluargamu.' },
        ],
    },
    {
        slug: 'khitanan',
        name: 'Khitanan',
        eventTypeCode: 'aqiqah',
        title: 'Undangan Khitanan Digital Praktis & Lengkap',
        metaDescription: 'Buat undangan khitanan atau walimatul khitan online dengan nama tamu, jadwal acara, arah lokasi, dan RSVP cepat.',
        intro: 'Bagikan kabar walimatul khitan dengan rapi kepada keluarga besar, tetangga, dan rekan kerja lewat satu tautan yang bisa dibuka siapa saja.',
        highlights: [
            'Tautan personal dengan nama penerima tamu agar tetap sopan.',
            'Petunjuk lokasi Google Maps memudahkan tamu dari luar kota.',
            'Ucapan dan doa restu terkumpul rapi dalam satu halaman.',
        ],
        sectionsPreview: ['Sampul acara', 'Sambutan keluarga', 'Profil putra', 'Jadwal & lokasi', 'RSVP & doa'],
        faqs: [
            { q: 'Apakah bisa mengirim ke banyak nama tamu?', a: 'Bisa. Tambahkan daftar nama tamu di dashboard, lalu tiap tamu dapat tautan sendiri.' },
        ],
    },
    {
        slug: 'wisuda',
        name: 'Wisuda',
        eventTypeCode: 'general',
        title: 'Undangan Wisuda & Syukuran Kelulusan Online',
        metaDescription: 'Buat undangan wisuda dan syukuran kelulusan digital lengkap dengan jadwal, lokasi makan bersama, dan RSVP tamu.',
        intro: 'Rayakan kelulusan bersama keluarga dan sahabat tanpa repot menyalin pesan yang sama berkali-kali. Semua info lokasi, waktu, dan galeri terkumpul rapi.',
        highlights: [
            'Desain modern yang cocok untuk momen akademik dan foto toga.',
            'Tamu bisa langsung menyimpan pengingat H-1 ke kalender.',
            'Tersedia kolom ucapan selamat untuk kenang-kenangan.',
        ],
        sectionsPreview: ['Sampul kelulusan', 'Ucapan syukur', 'Jadwal & lokasi', 'Galeri foto', 'RSVP & ucapan'],
        faqs: [
            { q: 'Apakah bisa menambahkan foto wisuda lebih dari satu?', a: 'Bisa, cukup pilih opsi tambah foto saat checkout atau unggah di galeri editor.' },
        ],
    },
    {
        slug: 'halal-bihalal',
        name: 'Halal Bihalal',
        eventTypeCode: 'general',
        title: 'Undangan Halal Bihalal & Reuni Keluarga Digital',
        metaDescription: 'Atur undangan halal bihalal atau reuni keluarga online lengkap dengan konfirmasi hadir, lokasi, dan kalender acara.',
        intro: 'Mengumpulkan banyak keluarga atau alumni butuh info yang jelas. Undangan digital memastikan jadwal, titik kumpul, dan jumlah peserta tercatat rapi.',
        highlights: [
            'Cocok untuk skala keluarga besar, kantor, maupun komunitas alumni.',
            'RSVP mencatat jumlah anggota keluarga yang ikut hadir.',
            'Rekap tamu tersedia rapi di dashboard.',
        ],
        sectionsPreview: ['Sampul acara', 'Sambutan panitia', 'Agenda & lokasi', 'RSVP peserta', 'Pesan & sapaan'],
        faqs: [
            { q: 'Apakah jumlah kehadiran bisa lebih dari 1 orang per tamu?', a: 'Bisa. Kuota tamu bisa diatur per nama di menu daftar tamu.' },
        ],
    },
    {
        slug: 'syukuran',
        name: 'Syukuran',
        eventTypeCode: 'general',
        title: 'Undangan Syukuran & Tasyakuran Online',
        metaDescription: 'Buat undangan syukuran rumah baru, keberangkatan, atau tasyakuran keluarga secara online dengan rapi dan cepat.',
        intro: 'Untuk tasyakuran rumah baru, doa bersama, maupun acara syukur lainnya, kirim undangan yang ringkas, sopan, dan mudah dipahami tamu dari segala usia.',
        highlights: [
            'Tampilan sederhana tanpa elemen yang membingungkan.',
            'Peta lokasi membantu tamu menemukan alamat dengan akurat.',
            'Pengingat kalender otomatis H-1 agar tamu tidak lupa jadwal.',
        ],
        sectionsPreview: ['Sampul syukuran', 'Sambutan tuan rumah', 'Jadwal & lokasi', 'RSVP kehadiran', 'Ucapan & doa'],
        faqs: [
            { q: 'Berapa lama waktu membuat undangan syukuran?', a: 'Biasanya 5 sampai 10 menit karena semua bagian sudah disusun siap isi.' },
        ],
    },
    {
        slug: 'acara-umum',
        name: 'Acara Umum',
        eventTypeCode: 'general',
        title: 'Undangan Acara Umum, Seminar & Gathering Online',
        metaDescription: 'Buat undangan online untuk seminar, gathering komunitas, workshop, atau acara kantor dengan RSVP dan tiket QR check-in.',
        intro: 'Satu platform praktis untuk kebutuhan undangan formal maupun santai: lengkap dengan daftar hadir, tiket QR untuk meja registrasi, dan rekap kehadiran.',
        highlights: [
            'Registrasi cepat di lokasi menggunakan scan QR dari HP panitia.',
            'Jadwal multi-sesi dan lokasi Google Maps tertata jelas.',
            'Rekap peserta bisa dilihat dan diekspor kapan saja.',
        ],
        sectionsPreview: ['Sampul acara', 'Deskripsi agenda', 'Jadwal & lokasi', 'RSVP peserta', 'Tiket QR check-in'],
        faqs: [
            { q: 'Apakah cocok untuk acara kantor atau komunitas?', a: 'Sangat cocok karena sudah dilengkapi daftar tamu, kuota, dan scan QR di lokasi.' },
        ],
    },
];

export const SEO_FEATURE_PAGES: SeoFeaturePage[] = [
    {
        slug: 'kartu-story-otomatis',
        name: 'Kartu Story Otomatis',
        title: 'Kartu Story IG & WA 9:16 Otomatis Setelah RSVP',
        metaDescription: 'Setiap tamu yang konfirmasi hadir langsung mendapat gambar Story 9:16 berdesain sesuai font tema untuk dibagikan ke Instagram atau WhatsApp.',
        intro: 'Setelah tamu menekan konfirmasi hadir di undangan, sistem otomatis membuatkan Kartu Story ukuran 9:16 bertuliskan nama tamu, nama acara, tanggal, dan font asli tema.',
        benefits: [
            'Tamu senang karena terasa eksklusif dan tinggal satu klik bagikan ke Story.',
            'Desain kartu menyesuaikan palet warna dan tipografi tema undanganmu.',
            'Tersedia juga tombol Simpan Gambar jika ingin diunggah manual.',
        ],
        howItWorks: [
            'Tamu membuka tautan undangan dan mengisi form RSVP dengan status hadir.',
            'Sistem membuat gambar JPEG 1080x1920 langsung dari server.',
            'Tamu menekan Bagikan ke Story atau Simpan Gambar.',
        ],
        faqs: [
            { q: 'Apakah bisa dicoba di demo tema?', a: 'Bisa. Di halaman demo setiap tema, Kartu Story langsung muncul sebagai contoh.' },
        ],
    },
    {
        slug: 'qr-check-in-tamu',
        name: 'QR Check-in Tamu',
        title: 'Tiket Masuk Digital & Scan QR Check-in Tamu',
        metaDescription: 'Kelola tamu di lokasi acara lebih cepat dengan tiket QR unik per penerima dan fitur scan langsung dari HP panitia.',
        intro: 'Setiap tamu mendapatkan kode QR unik yang tercantum di dalam undangan mereka. Saat tiba di lokasi, penerima tamu cukup memindai kode dari HP tanpa perlu kertas daftar hadir.',
        benefits: [
            'Mengurangi antrean panjang di meja registrasi.',
            'Mencegah salah catat nama tamu atau kuota hadir.',
            'Data tamu yang sudah hadir langsung tersimpan di rekap dashboard.',
        ],
        howItWorks: [
            'Pemilik undangan menambahkan daftar tamu di dashboard.',
            'Tamu membuka undangan dan menyimpan kode QR miliknya.',
            'Penerima tamu membuka halaman scanner di HP dan memindai QR saat tamu tiba.',
        ],
        faqs: [
            { q: 'Apakah perlu alat scanner khusus?', a: 'Tidak perlu. Cukup pakai kamera HP biasa langsung dari browser.' },
        ],
    },
    {
        slug: 'preview-link-whatsapp',
        name: 'Preview Link WhatsApp',
        title: 'Preview Link WhatsApp Otomatis dengan Nama Tamu',
        metaDescription: 'Setiap tautan undangan yang dikirim lewat WhatsApp menampilkan foto sampul, judul acara, dan nama penerima tamu secara otomatis.',
        intro: 'Saat tautan undangan dibagikan ke WhatsApp, sistem membuat gambar Open Graph dinamis agar tampilan pratinjau pesan terlihat rapi dan personal dengan nama tamu yang dituju.',
        benefits: [
            'Tamu langsung merasa disapa secara pribadi sebelum membuka tautan.',
            'Foto sampul tetap proporsional dan teks mudah terbaca di layar HP.',
            'Tampilan pesan WhatsApp terlihat lebih rapi dan terpercaya.',
        ],
        howItWorks: [
            'Salin tautan khusus tamu dari menu Tamu & QR.',
            'Tempel tautan di chat WhatsApp, lalu tunggu pratinjau muncul.',
            'Kirim pesan undangan seperti biasa.',
        ],
        faqs: [
            { q: 'Apakah nama tamu ikut berubah otomatis?', a: 'Ya, selama kamu mengirim tautan unik tiap tamu dari menu daftar tamu.' },
        ],
    },
    {
        slug: 'simpan-ke-kalender',
        name: 'Simpan ke Kalender',
        title: 'Simpan ke Google Calendar & File .ics Pengingat H-1',
        metaDescription: 'Tamu bisa langsung menambahkan jadwal acara ke Google Calendar atau Apple Calendar lengkap dengan pengingat otomatis satu hari sebelumnya.',
        intro: 'Banyak tamu ingin hadir tetapi lupa tanggal ketika hari acara tiba. Tombol Google Calendar dan file .ics memastikan tanggal acaramu tersimpan di kalender HP tamu lengkap dengan pengingat H-1.',
        benefits: [
            'Mendukung Google Calendar, Apple Calendar (iPhone), dan Outlook.',
            'Pengingat otomatis H-1 sudah terpasang di dalam file .ics.',
            'Kalender bulanan di halaman undangan langsung melingkari tanggal acara.',
        ],
        howItWorks: [
            'Tamu membuka bagian Jadwal & Lokasi di undangan.',
            'Pilih tombol Google Calendar atau Simpan .ics (H-1).',
            'Konfirmasi penyimpanan di aplikasi kalender HP.',
        ],
        faqs: [
            { q: 'Apakah zona waktu sudah sesuai?', a: 'Ya, konversi waktu otomatis menggunakan WIB agar jam acara akurat.' },
        ],
    },
    {
        slug: 'buku-tamu-rsvp',
        name: 'RSVP & Buku Tamu',
        title: 'Konfirmasi Kehadiran RSVP, Ucapan & Reaksi Emoji',
        metaDescription: 'Kumpulkan konfirmasi hadir, jumlah tamu, dan ucapan doa restu dengan rapi dalam satu dashboard yang mudah dipantau.',
        intro: 'Tidak perlu lagi mencatat satu per satu jawaban tamu dari chat WhatsApp. Semua konfirmasi hadir, pilihan sesi, dan ucapan doa tersimpan rapi dan bisa dipantau kapan saja.',
        benefits: [
            'Memisahkan konfirmasi kehadiran (RSVP) dan kolom ucapan doa.',
            'Tersedia reaksi emoji ringan agar buku tamu terasa hangat.',
            'Rekap jumlah tamu hadir tersedia langsung di dashboard.',
        ],
        howItWorks: [
            'Tamu memilih Hadir atau Tidak Hadir beserta jumlah orang.',
            'Tamu menulis doa atau ucapan di bagian khusus ucapan.',
            'Pemilik acara melihat seluruh rekap di menu Tamu & QR.',
        ],
        faqs: [
            { q: 'Apakah satu tamu bisa mengirim ucapan berulang?', a: 'Tidak. Ucapan dibatasi agar buku tamu tetap rapi dan bersih.' },
        ],
    },
    {
        slug: 'musik-dan-latar-foto',
        name: 'Musik & Latar Foto',
        title: 'Slideshow Foto Halus & Musik Latar Fleksibel',
        metaDescription: 'Unggah banyak foto dengan kompresi otomatis, pilih transisi slideshow per halaman, dan atur musik latar dari koleksi atau link YouTube.',
        intro: 'Setiap halaman di undangan bisa memiliki foto latar sendiri dengan transisi fade atau zoom halus, dipadukan musik latar yang mulai berputar saat tamu membuka sampul.',
        benefits: [
            'Foto otomatis dikompres agar loading tetap ringan di HP tamu.',
            'Tersedia kontrol tombol putar dan jeda musik yang rapi.',
            'Bebas memilih musik dari daftar admin atau tautan YouTube.',
        ],
        howItWorks: [
            'Unggah foto sampul dan galeri dari halaman editor.',
            'Pilih foto dan gaya transisi untuk tiap halaman.',
            'Pilih lagu latar yang paling sesuai suasana acara.',
        ],
        faqs: [
            { q: 'Apakah foto sample katalog ikut tampil di undangan saya?', a: 'Tidak. Undangan aslimu hanya menampilkan foto yang kamu unggah sendiri.' },
        ],
    },
    {
        slug: 'amplop-digital-qris',
        name: 'Amplop Digital',
        title: 'Tanda Kasih Digital, Rekening & Alamat Kirim Kado',
        metaDescription: 'Sediakan informasi rekening bank, e-wallet, QRIS, dan alamat kirim kado fisik dengan tombol salin nomor satu klik.',
        intro: 'Bagi tamu yang berhalangan hadir namun ingin mengirimkan tanda kasih, informasi rekening dan alamat kado disajikan rapi, sopan, dan mudah disalin tanpa salah ketik.',
        benefits: [
            'Mendukung rekening bank, e-wallet, gambar QRIS, dan alamat kirim kado.',
            'Tombol salin sekali klik untuk nomor rekening dan alamat.',
            'Dapat diaktifkan atau disembunyikan sesuai kebutuhan acaramu.',
        ],
        howItWorks: [
            'Tambahkan data rekening atau alamat di tab Hadiah pada editor.',
            'Tamu menekan tombol salin saat membuka bagian Tanda Kasih.',
            'Bagian ini otomatis tersusun mengikuti gaya visual tema.',
        ],
        faqs: [
            { q: 'Apakah bagian ini wajib diisi?', a: 'Tidak wajib. Jika tidak diisi atau dimatikan, bagian Tanda Kasih tidak akan tampil.' },
        ],
    },
    {
        slug: 'pembayaran-qris',
        name: 'Pembayaran QRIS',
        title: 'Aktivasi Undangan Praktis Menggunakan QRIS Dinamis',
        metaDescription: 'Susun undangan dulu secara gratis, lalu aktifkan saat siap dikirim menggunakan kode QRIS dengan nominal otomatis.',
        intro: 'Kamu bisa mencoba menyusun seluruh isi undangan tanpa membayar dulu. Setelah tampilannya pas, cukup selesaikan pembayaran lewat QRIS dari aplikasi bank atau e-wallet mana saja.',
        benefits: [
            'Nominal pembayaran langsung terisi otomatis di kode QRIS.',
            'Bisa bayar lewat mobile banking atau e-wallet apa pun yang mendukung QRIS.',
            'Tersedia kode promo resmi dari admin bila sedang ada potongan.',
        ],
        howItWorks: [
            'Buat draft undangan dan lengkapi isinya di editor.',
            'Pilih opsi pakai foto/video dan selesaikan checkout QRIS.',
            'Setelah diverifikasi admin, tautan langsung aktif dan siap dibagikan.',
        ],
        faqs: [
            { q: 'Apakah bisa mencoba editor sebelum bayar?', a: 'Bisa. Pembuatan akun dan penyusunan draft undangan gratis.' },
        ],
    },
];

export const SEO_GUIDE_PAGES: SeoGuidePage[] = [
    {
        slug: 'cara-membuat-undangan-online-sendiri',
        title: 'Cara Membuat Undangan Online Sendiri dalam 10 Menit',
        metaDescription: 'Panduan langkah demi langkah membuat undangan online sendiri dari pilih tema, isi jadwal, sampai kirim tautan WhatsApp.',
        category: 'Panduan',
        readMinutes: 4,
        intro: 'Membuat undangan online sendiri sekarang tidak butuh keahlian desain. Selama data acara sudah siap, kamu bisa menyusun dan membagikannya langsung dari HP.',
        sections: [
            {
                heading: '1. Siapkan data utama acara',
                paragraphs: ['Sebelum mulai, siapkan informasi inti agar proses mengisi editor lebih cepat dan minim revisi.'],
                bullets: ['Nama lengkap tuan rumah atau mempelai dan orang tua.', 'Tanggal, jam mulai, jam selesai, dan alamat lengkap lokasi.', 'Tautan Google Maps yang akurat.', 'Foto pilihan (jika ingin menampilkan galeri).'],
            },
            {
                heading: '2. Pilih tema yang sesuai suasana',
                paragraphs: ['Buka katalog tema dan coba halaman demo terlebih dulu. Pilih tema yang selaras dengan nuansa acaramu — misalnya editorial bersih, koran hitam-putih, cinema, atau floral lembut.'],
            },
            {
                heading: '3. Lengkapi editor dan cek pratinjau',
                paragraphs: ['Isi teks, jadwal, foto, dan informasi tanda kasih. Gunakan tombol Pratinjau untuk memastikan tidak ada salah ketik nama, tanggal, atau titik lokasi peta.'],
            },
            {
                heading: '4. Kirim tautan personal ke tiap tamu',
                paragraphs: ['Tambahkan nama tamu pada menu Tamu & QR agar setiap orang mendapatkan tautan unik dengan sapaan nama masing-masing di preview WhatsApp.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'contoh-kata-kata-undangan-pernikahan',
        title: 'Contoh Kata-Kata Undangan Pernikahan yang Sopan & Hangat',
        metaDescription: 'Kumpulan contoh kalimat undangan pernikahan formal, santai, dan islami yang siap pakai untuk undangan online.',
        category: 'Inspirasi Teks',
        readMinutes: 5,
        intro: 'Memilih kalimat undangan yang tepat membantu pesan terasa tulus dan tidak kaku. Berikut beberapa contoh yang bisa langsung disesuaikan.',
        sections: [
            {
                heading: 'Gaya Formal & Sopan',
                paragraphs: ['Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir memberikan doa restu pada acara pernikahan putra-putri kami.'],
            },
            {
                heading: 'Gaya Hangat & Santai',
                paragraphs: ['Hari yang kami tunggu akhirnya tiba. Dengan penuh rasa syukur, kami ingin mengajakmu hadir merayakan awal perjalanan baru kami bersama keluarga dan orang-orang terdekat.'],
            },
            {
                heading: 'Kalimat Penutup',
                paragraphs: ['Kehadiran dan doa restu Anda adalah kado terindah bagi kami. Terima kasih telah menjadi bagian dari cerita bahagia ini.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'contoh-pesan-whatsapp-kirim-undangan',
        title: 'Contoh Pesan WhatsApp untuk Mengirim Undangan Online',
        metaDescription: 'Template pesan WhatsApp sopan untuk mengirim link undangan ke keluarga, rekan kerja, dan teman dekat.',
        category: 'WhatsApp',
        readMinutes: 4,
        intro: 'Mengirim tautan undangan saja tanpa kalimat pengantar terasa kurang sopan. Gunakan pengantar singkat sesuai kedekatanmu dengan tamu.',
        sections: [
            {
                heading: 'Untuk Keluarga & Orang Lebih Tua',
                paragraphs: ['Assalamualaikum / Selamat pagi Bapak/Ibu, tanpa mengurangi rasa hormat, izinkan kami mengundang Bapak/Ibu untuk hadir pada acara kami. Detail acara dan lokasi dapat dilihat melalui tautan berikut.'],
            },
            {
                heading: 'Untuk Teman Dekat',
                paragraphs: ['Halo, kami mau mengundang kamu untuk datang di acara spesial kami nanti. Semua info jadwal dan lokasi ada di link ini ya. Ditunggu kehadirannya.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'tips-menulis-nama-tamu-undangan',
        title: 'Tips Menulis Nama Tamu Undangan Agar Tidak Salah',
        metaDescription: 'Cara rapi menulis nama penerima, gelar, dan pasangan di undangan online supaya tetap sopan dan bebas salah ketik.',
        category: 'Tips',
        readMinutes: 3,
        intro: 'Kesalahan kecil pada penulisan nama atau gelar tamu sering mengurangi kesan hangat. Beberapa aturan sederhana bisa menghindarinya.',
        sections: [
            {
                heading: 'Cek ulang ejaan dan gelar',
                paragraphs: ['Pastikan huruf kapital, gelar akademik, atau sapaan keluarga seperti Pak, Bu, Om, Tante sudah tepat sebelum membagikan tautan.'],
            },
            {
                heading: 'Tulis dengan ringkas',
                paragraphs: ['Hindari nama yang terlalu panjang agar tampilan sampul dan preview link WhatsApp tetap proporsional di layar HP.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'cara-mengatur-rsvp-tamu-agar-rapi',
        title: 'Cara Mengatur RSVP Tamu Agar Jumlah Hadir Akurat',
        metaDescription: 'Strategi sederhana mengelola konfirmasi hadir tamu, kuota per undangan, dan pengingat H-1 agar konsumsi tepat sasaran.',
        category: 'Manajemen Acara',
        readMinutes: 4,
        intro: 'Data RSVP yang rapi membantu kamu memperkirakan porsi konsumsi, jumlah kursi, hingga pembagian sesi acara dengan lebih tenang.',
        sections: [
            {
                heading: 'Tetapkan kuota per tamu',
                paragraphs: ['Gunakan fitur kuota pada daftar tamu supaya jumlah orang yang dikonfirmasi tetap sesuai kapasitas gedung.'],
            },
            {
                heading: 'Arahkan tamu menyimpan kalender',
                paragraphs: ['Minta tamu yang sudah mengonfirmasi hadir untuk menekan tombol Simpan .ics (H-1) agar tidak lupa jadwal.'],
            },
        ],
        relatedEventSlug: 'acara-umum',
    },
    {
        slug: 'perbedaan-undangan-digital-dan-cetak',
        title: 'Perbedaan Undangan Digital dan Cetak: Mana yang Lebih Efektif?',
        metaDescription: 'Perbandingan objektif biaya, fleksibilitas revisi, jangkauan distribusi, dan pengalaman tamu antara undangan online dan cetak.',
        category: 'Edukasi',
        readMinutes: 4,
        intro: 'Keduanya punya kelebihan masing-masing. Banyak penyelenggara acara kini memadukan keduanya sesuai kebutuhan tamu.',
        sections: [
            {
                heading: 'Keunggulan undangan digital',
                paragraphs: ['Cepat direvisi jika ada perubahan jam, dilengkapi Google Maps langsung, RSVP otomatis, serta hemat biaya cetak dan ongkos kirim.'],
            },
            {
                heading: 'Kapan undangan cetak masih dibutuhkan',
                paragraphs: ['Undangan fisik cocok sebagai tanda hormat khusus untuk sesepuh, tokoh masyarakat, atau keluarga inti dalam jumlah terbatas.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'contoh-kata-kata-undangan-aqiqah',
        title: 'Contoh Kata-Kata Undangan Aqiqah yang Sopan & Penuh Doa',
        metaDescription: 'Kumpulan kalimat undangan aqiqah dan tasyakuran kelahiran anak yang singkat, hangat, dan mudah diedit.',
        category: 'Inspirasi Teks',
        readMinutes: 3,
        intro: 'Kalimat undangan aqiqah umumnya diawali ucapan syukur atas kelahiran buah hati, diikuti nama lengkap anak serta doa yang diharapkan.',
        sections: [
            {
                heading: 'Pembuka Aqiqah',
                paragraphs: ['Alhamdulillah, telah lahir dengan selamat putra/putri kami. Sebagai wujud rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara tasyakuran aqiqah.'],
            },
            {
                heading: 'Doa Penutup',
                paragraphs: ['Mohon doa restu agar buah hati kami tumbuh menjadi anak yang sehat, berbakti, dan membawa kebaikan bagi sesama.'],
            },
        ],
        relatedEventSlug: 'aqiqah',
    },
    {
        slug: 'contoh-kata-kata-undangan-khitanan',
        title: 'Contoh Kata-Kata Undangan Khitanan yang Rapi & Siap Pakai',
        metaDescription: 'Contoh teks undangan walimatul khitan untuk keluarga dan tetangga yang mudah disesuaikan di undangan online.',
        category: 'Inspirasi Teks',
        readMinutes: 3,
        intro: 'Susunan pesan khitanan yang jelas membantu tamu langsung memahami hari, jam makan bersama, dan alamat acara.',
        sections: [
            {
                heading: 'Format Singkat & Jelas',
                paragraphs: ['Dengan penuh rasa syukur, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada acara syukuran khitan putra kami.'],
            },
        ],
        relatedEventSlug: 'khitanan',
    },
    {
        slug: 'contoh-kata-kata-undangan-ulang-tahun',
        title: 'Contoh Kata-Kata Undangan Ulang Tahun Anak & Dewasa',
        metaDescription: 'Inspirasi kalimat undangan ulang tahun yang santai, ceria, dan cocok dibagikan lewat WhatsApp.',
        category: 'Inspirasi Teks',
        readMinutes: 3,
        intro: 'Gaya bahasa ulang tahun lebih bebas dan akrab. Pastikan informasi waktu, tempat, dan dress code tetap mudah terbaca.',
        sections: [
            {
                heading: 'Untuk Acara Anak',
                paragraphs: ['Ayo datang dan rayakan ulang tahun buah hati kami. Ada banyak permainan seru, kue ulang tahun, dan waktu bermain bersama teman-teman.'],
            },
            {
                heading: 'Untuk Makan Malam Dewasa',
                paragraphs: ['Tahun ini saya ingin merayakan ulang tahun dengan makan malam santai bersama teman-teman terdekat. Ditunggu kehadirannya ya.'],
            },
        ],
        relatedEventSlug: 'ulang-tahun',
    },
    {
        slug: 'checklist-persiapan-acara-30-hari',
        title: 'Checklist Persiapan Acara 30 Hari Sebelum Hari H',
        metaDescription: 'Daftar periksa praktis dari H-30 sampai H-1 supaya persiapan pernikahan atau acara besar tetap tenang dan terkendali.',
        category: 'Manajemen Acara',
        readMinutes: 5,
        intro: 'Membagi tugas ke beberapa minggu membuat persiapan jauh lebih ringan dan mencegah hal penting terlewat.',
        sections: [
            {
                heading: 'H-30 sampai H-14',
                paragraphs: ['Finalisasi daftar tamu, susun isi undangan online, periksa akurasi titik Google Maps, dan mulai bagikan tautan ke tamu luar kota.'],
            },
            {
                heading: 'H-7 sampai H-1',
                paragraphs: ['Cek rekap RSVP, pastikan petugas meja registrasi sudah mencoba scan QR, dan kirim pengingat ramah bagi tamu yang belum konfirmasi.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'tips-memilih-tema-undangan-digital',
        title: 'Tips Memilih Tema Undangan Digital Sesuai Konsep Acara',
        metaDescription: 'Panduan singkat memilih tema editorial, koran, cinema, floral, atau monokrom agar selaras dengan dress code dan venue.',
        category: 'Tips',
        readMinutes: 3,
        intro: 'Tema undangan adalah kesan pertama yang dilihat tamu sebelum datang ke lokasi. Pilih yang sejalan dengan suasana acaramu.',
        sections: [
            {
                heading: 'Perhatikan keterbacaan di HP',
                paragraphs: ['Coba buka halaman demo tema langsung dari layar HP. Pastikan font judul, jam acara, dan alamat terbaca jelas tanpa perlu zoom.'],
            },
            {
                heading: 'Selaraskan dengan foto yang dimiliki',
                paragraphs: ['Kalau belum ada foto, tema berbasis tipografi seperti koran, boarding pass, atau editorial bersih tetap terlihat menarik.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
    {
        slug: 'etika-mengirim-undangan-lewat-whatsapp',
        title: 'Etika Mengirim Undangan Lewat WhatsApp Agar Tetap Sopan',
        metaDescription: 'Waktu kirim terbaik, cara menyapa penerima, dan hal yang sebaiknya dihindari saat membagikan tautan undangan online.',
        category: 'WhatsApp',
        readMinutes: 3,
        intro: 'Undangan digital tetap bisa terasa sangat hangat dan hormat apabila dikirim dengan cara yang tepat.',
        sections: [
            {
                heading: 'Kirim lewat pesan pribadi untuk tamu penting',
                paragraphs: ['Untuk keluarga inti, atasan, atau sesepuh, hindari hanya melempar tautan di grup. Kirim pesan pribadi lengkap dengan nama mereka.'],
            },
            {
                heading: 'Pilih jam kirim yang wajar',
                paragraphs: ['Sebaiknya kirim antara pukul 08.00 sampai 20.00 waktu setempat agar pesan tidak mengganggu waktu istirahat penerima.'],
            },
        ],
        relatedEventSlug: 'pernikahan',
    },
];

export function findSeoEvent(slug: string): SeoEventPage | undefined {
    return SEO_EVENT_PAGES.find((p) => p.slug === slug);
}

export function findSeoFeature(slug: string): SeoFeaturePage | undefined {
    return SEO_FEATURE_PAGES.find((p) => p.slug === slug);
}

export function findSeoGuide(slug: string): SeoGuidePage | undefined {
    return SEO_GUIDE_PAGES.find((p) => p.slug === slug);
}

export const SEO_SERVICE_PAGES: SeoServicePage[] = [
    {
        slug: 'jasa-pembuatan-undangan-online',
        name: 'Undangan Online Mandiri',
        title: 'Layanan Pembuatan Undangan Online Siap Pakai',
        metaDescription: 'Buat dan aktifkan undangan online sendiri dalam hitungan menit. Lengkap dengan nama tiap tamu, RSVP, QR check-in, dan Kartu Story 9:16.',
        intro: 'Cerita Hari Ini menyediakan layanan pembuatan undangan online yang rapi, cepat diedit dari HP, dan bisa langsung dibagikan lewat WhatsApp tanpa batas tamu.',
        deliverables: [
            'Halaman undangan responsif dengan tema dan font pilihan.',
            'Tautan personal dengan nama penerima tamu otomatis.',
            'Form RSVP, buku ucapan doa, dan kalender pengingat H-1.',
            'Pembayaran aktivasi praktis lewat QRIS dinamis.',
        ],
        idealFor: ['Pasangan yang ingin mengatur undangan sendiri tanpa menunggu revisi lama.', 'Keluarga yang butuh tautan undangan siap kirim dalam sehari.', 'Acara yang sewaktu-waktu perlu ubah jam atau titik peta.'],
        relatedEventSlug: 'pernikahan',
        faqs: [
            { q: 'Apakah bisa buat draft dulu sebelum bayar?', a: 'Bisa. Semua pengguna dapat menyusun undangan sampai pas sebelum mengaktifkannya dengan QRIS.' },
            { q: 'Kalau ada perubahan jadwal setelah aktif apakah bisa diedit?', a: 'Bisa. Perubahan di editor langsung tampil di tautan undangan yang sama.' },
        ],
    },
    {
        slug: 'undangan-digital-pernikahan',
        name: 'Undangan Digital Pernikahan',
        title: 'Layanan Undangan Digital Pernikahan Lengkap',
        metaDescription: 'Layanan undangan digital pernikahan dengan banyak pilihan tema, RSVP, galeri foto, amplop digital, QR check-in, dan Kartu Story 9:16.',
        intro: 'Mulai dari akad nikah hingga resepsi, seluruh informasi acara tersusun rapi dalam satu tautan yang nyaman dibuka keluarga maupun teman.',
        deliverables: [
            'Jadwal akad dan resepsi lengkap dengan peta Google Maps.',
            'Kalender bulanan bergaya tema + tombol Google Calendar & .ics (H-1).',
            'Bagian tanda kasih (rekening, e-wallet, alamat kirim kado).',
            'Preview link WhatsApp otomatis dengan nama tamu.',
        ],
        idealFor: ['Pernikahan intimate maupun resepsi keluarga besar.', 'Pasangan dengan tamu dari berbagai kota.', 'Pengantin yang ingin rekap kehadiran lebih akurat.'],
        relatedEventSlug: 'pernikahan',
        faqs: [
            { q: 'Apakah mendukung tema tanpa foto?', a: 'Ya, tersedia opsi harga dasar tanpa foto dengan tipografi yang tetap rapi.' },
        ],
    },
    {
        slug: 'undangan-digital-dengan-rsvp',
        name: 'RSVP & Rekap Tamu',
        title: 'Layanan Undangan Digital dengan RSVP & Rekap Kehadiran',
        metaDescription: 'Kumpulkan konfirmasi hadir, jumlah tamu, pilihan sesi, dan ucapan doa secara otomatis dalam satu dashboard.',
        intro: 'Bantu persiapan konsumsi dan tempat duduk lebih tenang dengan pencatatan RSVP yang langsung masuk ke dashboard tanpa perlu merekap chat satu per satu.',
        deliverables: [
            'Pilihan Hadir atau Tidak Hadir beserta jumlah anggota.',
            'Batas kuota tamu per tautan undangan.',
            'Pemisahan form RSVP dan kolom ucapan doa.',
            'Rekap jumlah kehadiran real-time di dashboard.',
        ],
        idealFor: ['Acara dengan kapasitas gedung terbatas.', 'Acara yang membagi tamu ke beberapa sesi jam.', 'Panitia keluarga yang butuh data jumlah tamu cepat.'],
        relatedEventSlug: 'acara-umum',
        faqs: [
            { q: 'Apakah bisa mengatur kuota per tamu?', a: 'Bisa. Kuota diatur di menu daftar tamu sesuai jumlah orang yang diundang.' },
        ],
    },
    {
        slug: 'undangan-digital-qr-check-in',
        name: 'QR Check-in Venue',
        title: 'Layanan Undangan Digital & QR Check-in Tamu di Lokasi',
        metaDescription: 'Ganti buku tamu kertas dengan tiket QR unik per penerima yang bisa dipindai langsung dari kamera HP panitia.',
        intro: 'Setiap tamu menerima tiket masuk QR unik langsung di undangannya. Saat tiba di lokasi, penerima tamu cukup memindai kode untuk mencatat kehadiran.',
        deliverables: [
            'Kode QR unik otomatis dengan logo pita untuk tiap tamu.',
            'Halaman scanner berbasis kamera HP langsung di browser.',
            'Status check-in tercatat rapi beserta waktu kedatangan.',
        ],
        idealFor: ['Resepsi pernikahan dengan meja registrasi.', 'Seminar, workshop, dan gathering komunitas.', 'Acara kantor yang butuh pencatatan kehadiran rapi.'],
        relatedEventSlug: 'acara-umum',
        faqs: [
            { q: 'Apakah panitia perlu membeli alat scan?', a: 'Tidak perlu. Kamera HP biasa sudah cukup untuk memindai QR check-in.' },
        ],
    },
    {
        slug: 'undangan-digital-whatsapp',
        name: 'Distribusi WhatsApp Personal',
        title: 'Layanan Undangan Digital dengan Preview Link WhatsApp',
        metaDescription: 'Kirim tautan undangan lewat WhatsApp dengan preview gambar dinamis yang menampilkan nama penerima secara otomatis.',
        intro: 'Tampilan pesan WhatsApp yang rapi membuat tamu merasa dihormati. Setiap tautan khusus tamu otomatis memuat foto sampul, judul acara, dan nama penerima.',
        deliverables: [
            'Tautan personal unik untuk setiap nama tamu.',
            'Open Graph preview dinamis (1200x630) otomatis untuk WhatsApp.',
            'Pengelolaan daftar tamu rapi dari HP.',
        ],
        idealFor: ['Pemilik acara yang membagikan undangan lewat WhatsApp.', 'Tamu keluarga besar dan rekan kerja.', 'Acara yang ingin menghindari kesan pesan broadcast generik.'],
        relatedEventSlug: 'pernikahan',
        faqs: [
            { q: 'Apakah nama tamu otomatis muncul di gambar preview?', a: 'Ya, selama tautan yang dikirim memakai link personal tamu dari menu Tamu & QR.' },
        ],
    },
    {
        slug: 'undangan-online-acara-kantor',
        name: 'Acara Kantor & Komunitas',
        title: 'Layanan Undangan Online Acara Kantor, Seminar & Gathering',
        metaDescription: 'Undangan online rapi untuk seminar, gathering, launching produk, dan acara komunitas dengan RSVP dan QR check-in.',
        intro: 'Solusi praktis untuk panitia acara kantor atau komunitas yang butuh halaman informasi agenda, peta lokasi, konfirmasi hadir, dan registrasi QR.',
        deliverables: [
            'Halaman agenda multi-sesi dengan alamat dan Google Maps.',
            'Pencatatan kehadiran peserta via RSVP dan scan QR.',
            'Tombol simpan ke Google Calendar & file .ics (H-1).',
        ],
        idealFor: ['Gathering perusahaan dan reuni alumni.', 'Workshop, seminar, dan kelas komunitas.', 'Syukuran kantor atau buka bersama.'],
        relatedEventSlug: 'acara-umum',
        faqs: [
            { q: 'Apakah bisa dipakai untuk acara non-pernikahan?', a: 'Bisa. Tersedia kategori Acara Umum, Ulang Tahun, Aqiqah, Khitanan, dan lainnya.' },
        ],
    },
    {
        slug: 'undangan-online-keluarga',
        name: 'Acara Keluarga',
        title: 'Layanan Undangan Online Aqiqah, Khitanan & Syukuran',
        metaDescription: 'Undangan online sopan dan mudah dibaca untuk acara aqiqah, khitanan, lamaran, halal bihalal, dan syukuran keluarga.',
        intro: 'Dirancang agar nyaman dibaca orang tua maupun kerabat muda, dengan tulisan jelas, peta lokasi akurat, dan tautan personal yang mudah dibagikan.',
        deliverables: [
            'Bagian sambutan dan doa yang bebas diedit.',
            'Petunjuk Google Maps agar tamu mudah menemukan alamat.',
            'Kolom ucapan dan doa restu dalam satu halaman.',
        ],
        idealFor: ['Tasyakuran aqiqah dan kelahiran buah hati.', 'Walimatul khitan dan syukuran rumah baru.', 'Halal bihalal dan arisan keluarga besar.'],
        relatedEventSlug: 'aqiqah',
        faqs: [
            { q: 'Apakah tampilannya mudah dipakai tamu yang lebih tua?', a: 'Ya. Ukuran huruf dan tombol dibuat jelas serta langsung terbuka tanpa instal aplikasi.' },
        ],
    },
    {
        slug: 'undangan-digital-tanpa-foto',
        name: 'Undangan Tanpa Foto',
        title: 'Layanan Undangan Digital Tanpa Foto (Minimalis & Hemat)',
        metaDescription: 'Buat undangan online elegan tanpa perlu foto prewedding. Fokus tipografi rapi, harga lebih hemat, tetap lengkap dengan RSVP & QR.',
        intro: 'Tidak semua acara menyiapkan foto prewedding atau galeri. Pilihan tanpa foto menjaga tampilan tetap rapi, sopan, ringan dibuka, dan lebih hemat biaya.',
        deliverables: [
            'Harga dasar tema tanpa biaya tambahan foto.',
            'Tetap mendapat seluruh fitur utama (RSVP, QR, Kalender, Story Card).',
            'Tidak pernah menampilkan foto sample katalog di undanganmu.',
        ],
        idealFor: ['Pasangan yang mengutamakan kesederhanaan atau tanpa foto prewedding.', 'Acara syukuran, aqiqah, khitanan, dan doa bersama.', 'Penggunaan mendadak yang tidak sempat sesi foto.'],
        relatedEventSlug: 'syukuran',
        faqs: [
            { q: 'Apakah foto sample katalog akan muncul kalau saya tidak upload foto?', a: 'Tidak. Undangan tanpa foto murni tampil bersih mengikuti warna dan tipografi tema.' },
        ],
    },
];

export function findSeoService(slug: string): SeoServicePage | undefined {
    return SEO_SERVICE_PAGES.find((p) => p.slug === slug);
}
