import type { Metadata, Viewport } from 'next';
import { Cinzel, Cormorant_Garamond, DM_Serif_Display, Great_Vibes, Pinyon_Script, Playfair_Display, Poppins } from 'next/font/google';
import { PwaRegistrar } from '@/components/ui/PwaRegistrar';
import { MotionProvider } from '@/components/ui/MotionProvider';
import './globals.css';

const poppins = Poppins({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-poppins',
    display: 'swap',
});

const weddingSerif = Cormorant_Garamond({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-wedding-serif',
    display: 'swap',
});

const weddingScript = Pinyon_Script({
    subsets: ['latin'],
    weight: ['400'],
    variable: '--font-wedding-script',
    display: 'swap',
});

const weddingScriptAlt = Great_Vibes({
    subsets: ['latin'],
    weight: ['400'],
    variable: '--font-wedding-script-alt',
    display: 'swap',
});

const weddingDisplay = Playfair_Display({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-wedding-display',
    display: 'swap',
});

const weddingLatin = Cinzel({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-wedding-latin',
    display: 'swap',
});

const weddingClassic = DM_Serif_Display({
    subsets: ['latin'],
    weight: ['400'],
    variable: '--font-wedding-classic',
    display: 'swap',
});

export const metadata: Metadata = {
    metadataBase: new URL((process.env.APP_URL || 'https://ceritahariini.my.id').replace(/\/$/, '')),
    title: {
        default: 'Cerita Hari Ini',
        template: '%s | Cerita Hari Ini',
    },
    description: 'Platform undangan online untuk pernikahan, ulang tahun, aqiqah, khitanan, dan berbagai acara dengan nama tiap tamu, RSVP, QR check-in, Kartu Story 9:16, dan pengingat kalender.',
    keywords: [
        'undangan online',
        'undangan digital',
        'undangan pernikahan online',
        'undangan ulang tahun digital',
        'undangan aqiqah online',
        'undangan khitanan digital',
        'undangan qr check-in',
        'rsvp online',
    ],
    robots: {
        index: true,
        follow: true,
    },
    manifest: '/manifest.webmanifest',
    icons: {
        icon: [
            { url: '/favicon.ico', sizes: 'any' },
            { url: '/icons/icon.svg', type: 'image/svg+xml' },
            { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        ],
        apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: 'default',
        title: 'Cerita Hari Ini',
    },
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: 'cover',
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#ffffff' },
        { media: '(prefers-color-scheme: dark)', color: '#0f0f12' },
    ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="id" className={`${poppins.variable} ${weddingSerif.variable} ${weddingScript.variable} ${weddingScriptAlt.variable} ${weddingDisplay.variable} ${weddingLatin.variable} ${weddingClassic.variable}`} suppressHydrationWarning>
            <body className="full-lvh font-sans antialiased selection:bg-crimson-700 selection:text-white">
                <PwaRegistrar />
                <MotionProvider>{children}</MotionProvider>
            </body>
        </html>
    );
}
