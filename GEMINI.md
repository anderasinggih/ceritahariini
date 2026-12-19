# Cerita Hari Ini Project Rules

## Identitas Proyek
- Nama Aplikasi: **Cerita Hari Ini** (aplikasi penyedia undangan online untuk pernikahan, ulang tahun, aqiqah, khitanan, dan acara umum).
- Bahasa utama aplikasi: **Bahasa Indonesia** (URL routing memakai bahasa Inggris, misal `/dashboard`, `/invitations`, `/orders`, `/chat`, `/admin`, `/admin/packages`, `/admin/promos`, `/admin/payments`, `/admin/settings`).
- Repository remote: `https://github.com/anderasinggih/ceritahariini.git` (dan `origin`).

## Prinsip Engineering Wajib
- Patuhi skill **Andrej Karpathy (`karpathy-guidelines`)** dan **Ponytail (`ponytail`)**: solusi terkecil yang bersih, modular, tanpa over-engineering.
- Gunakan **Next.js App Router (TypeScript)**, **Drizzle ORM + MySQL (`mysql2`)**, **React 19**, **Tailwind CSS v4**, **Sharp**, dan **custom `server.js`** untuk Node.js 22 (cPanel Passenger / VPS).
- Seluruh struktur data memakai **ERD relasional MySQL yang rapi** di `src/db/schema/` dengan foreign key, unique constraint, dan index yang tepat.

## Aturan Ketat Penulisan Kode
1. **Zero Comments**: Dilarang keras menulis komentar apa pun di dalam kode (`//`, `/* */`, `{/* */}`, `<!-- -->`).
2. **Zero Inline Style**: Dilarang menggunakan atribut `style="..."` atau `style={{...}}` pada TSX/HTML/JS. Semua styling wajib melalui Tailwind utility class atau token CSS di `src/app/globals.css`.
3. **Zero Hardcode**: Dilarang menaruh data bisnis secara hardcoded (harga paket, kuota, durasi aktif, kode promo, jenis acara, tema, musik, payload QRIS Statis, aturan checkout, copy landing page, footer, kontak, atau media sosial). Seluruhnya tersimpan di MySQL dan dikelola penuh oleh Admin.
4. **Zero Fallback**: Validasi harus ketat dan gagal secara eksplisit dengan pesan yang jelas.
5. **Anti AI Slop UI**: Desain editorial bersih, hangat, dan modular. Latar putih `#FFFFFF`, blush tipis `#FDF5F6`, identitas **Merah Pita (`#851B2B`)**, teks netral `#18181B`, tipografi seragam **Poppins**, tanpa coklat pada komponen web, dan Dark Mode obsidian `#0F0F12` / `#17171B` untuk dashboard & chat.
6. **Anti Copywriting Lebay**: Gunakan bahasa Indonesia biasa, hangat, jujur, dan manusiawi (`human-copywriting`).

## Aturan Domain & Pembayaran
- Format nomor telepon Indonesia `08...` (`^08[0-9]{8,13}$`).
- Pembayaran menggunakan **QRIS Dinamis** langsung dari **Payload QRIS Statis** di MySQL (EMVCo TLV Tag `01=12`, Tag `54` nominal, CRC16-CCITT).
- Validasi pembayaran dilakukan manual oleh Admin dalam transaksi MySQL atomik (`FOR UPDATE`) dan tercatat di `activity_logs`.
- Link undangan menghasilkan **Open Graph Preview dinamis** (`og:image` dengan foto sampul + nama penerima tamu) saat dibagikan ke WhatsApp.
