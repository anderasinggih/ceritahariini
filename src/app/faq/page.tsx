import type { Metadata } from 'next';
import Link from 'next/link';
import { SEO_APP_URL } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
    title: 'FAQ — Tanya Jawab Seputar Undangan Online',
    description: 'Jawaban singkat seputar cara membuat undangan online, pembayaran QRIS, daftar tamu, Kartu Story 9:16, QR check-in, dan kalender H-1.',
    alternates: { canonical: `${SEO_APP_URL}/faq` },
};

const FAQ_ITEMS = [
    {
        q: 'Apakah membuat draft undangan gratis?',
        a: 'Ya. Kamu bisa daftar, memilih tema, dan menyusun isi undangan tanpa membayar terlebih dahulu. Pembayaran QRIS dilakukan hanya saat undangan siap diaktifkan.',
    },
    {
        q: 'Berapa biaya untuk satu undangan?',
        a: 'Harga mengikuti tema yang dipilih, ditambah opsi opsional tambah foto atau tambah video jika diperlukan. Semua harga tampil jelas di halaman katalog dan /harga.',
    },
    {
        q: 'Apakah tamu perlu memasang aplikasi?',
        a: 'Tidak. Undangan terbuka langsung di browser HP tamu melalui tautan WhatsApp.',
    },
    {
        q: 'Bagaimana cara kerja Kartu Story 9:16?',
        a: 'Setelah tamu mengisi konfirmasi hadir (RSVP), sistem otomatis membuat gambar ukuran 9:16 berisi nama tamu, nama acara, tanggal, dan font asli tema untuk langsung dibagikan ke Story IG atau WA.',
    },
    {
        q: 'Apakah tersedia fitur scan QR tamu di lokasi acara?',
        a: 'Ya. Setiap tamu mendapat tiket QR unik yang bisa dipindai langsung dari kamera HP panitia melalui halaman Tamu & QR di dashboard.',
    },
    {
        q: 'Bagaimana tamu mengingat tanggal acara?',
        a: 'Bagian jadwal dilengkapi kalender bulanan bergaya sesuai tema, tautan Google Calendar, serta tombol Simpan .ics dengan pengingat otomatis H-1.',
    },
    {
        q: 'Apakah foto sample katalog ikut tampil di undangan saya?',
        a: 'Tidak. Undangan aslimu hanya menampilkan foto yang kamu unggah sendiri.',
    },
    {
        q: 'Bagaimana cara pembayaran?',
        a: 'Pembayaran menggunakan QRIS dinamis dengan nominal otomatis sehingga bisa dibayar dari mobile banking atau e-wallet mana pun.',
    },
];

export default function FaqPage() {
    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${SEO_APP_URL}/faq` },
            ],
        },
        {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQ_ITEMS.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
        },
    ];

    return (
        <SeoShell breadcrumbs={[{ label: 'FAQ' }]}>
            <JsonLd data={structuredData} />
            <div className="mx-auto max-w-3xl">
                <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                    Pertanyaan yang Sering Ditanyakan
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
                    Jawaban ringkas seputar cara kerja, harga, fitur tamu, dan aktivasi undangan.
                </p>

                <div className="mt-8 divide-y divide-cream-200 rounded-2xl border border-cream-300/80 bg-white">
                    {FAQ_ITEMS.map((item) => (
                        <div key={item.q} className="p-5">
                            <h2 className="text-sm font-semibold text-cocoa-900 sm:text-base">{item.q}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-cocoa-600">{item.a}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/register" className="ui-btn ui-btn-primary ui-btn-md px-6">
                        Buat Undangan Gratis
                    </Link>
                    <Link href="/tema" className="ui-btn ui-btn-secondary ui-btn-md px-6">
                        Lihat Katalog Tema
                    </Link>
                </div>
            </div>
        </SeoShell>
    );
}
