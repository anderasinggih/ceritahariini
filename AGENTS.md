# Cerita Hari Ini Agent Rules

Ikuti seluruh aturan wajib di `GEMINI.md` pada root proyek ini tanpa pengecualian:
- Stack: Next.js App Router (TypeScript), Drizzle ORM (MySQL), React 19, Tailwind CSS v4, custom `server.js` (Node.js 22 / cPanel Passenger).
- Prinsip: `karpathy-guidelines` dan `ponytail` (kesederhanaan, modular, tanpa over-engineering).
- Aturan ketat: **Zero Comments**, **Zero Inline Style**, **Zero Hardcode**, **Zero Fallback**, **Anti AI Slop UI**, dan **Anti Copywriting Lebay**.
- Seluruh nilai bisnis (paket, harga, kuota, promo, jenis acara, tema, musik, QRIS Statis, copy landing, footer, kontak, sosmed, dan pengaturan checkout) wajib dinamis dari MySQL dan dapat diubah penuh dari Admin Panel.
- Verifikasi sebelum commit: `npm run check:rules`, `npm run typecheck`, `npm test`, dan `npm run build`.
