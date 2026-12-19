import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { buildFooterFromMap, getAllSettingsMap } from '@/lib/settings';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { SiteFooter } from '@/components/ui/SiteFooter';

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface SeoShellProps {
    breadcrumbs: BreadcrumbItem[];
    children: React.ReactNode;
}

const HUB_LINKS = [
    { href: '/layanan', label: 'Layanan' },
    { href: '/tema', label: 'Tema' },
    { href: '/acara', label: 'Acara' },
    { href: '/fitur', label: 'Fitur' },
    { href: '/panduan', label: 'Panduan' },
    { href: '/fotografer', label: 'Fotografer' },
    { href: '/harga', label: 'Harga' },
    { href: '/faq', label: 'FAQ' },
];

export async function SeoShell({ breadcrumbs, children }: SeoShellProps) {
    const [settingsMap, user] = await Promise.all([getAllSettingsMap(), getCurrentUser()]);
    const footer = buildFooterFromMap(settingsMap);
    const authHref = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : null;
    const chatHref = user ? (user.role === 'admin' ? '/admin/chat' : '/chat') : '/login';

    return (
        <div className="ui-shell-public full-lvh flex min-h-[100dvh] flex-col bg-white">
            <header className="safe-pt border-b border-cream-300/80 bg-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href="/" className="shrink-0">
                        <BrandLogo variant="crimson" size="md" />
                    </Link>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-sm font-medium text-cocoa-700 md:flex">
                        {HUB_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} className="transition hover:text-crimson-700">
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex shrink-0 items-center gap-2">
                        {authHref ? (
                            <Link href={authHref} className="ui-btn ui-btn-primary ui-btn-sm">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className="hidden px-3 py-2 text-sm font-medium text-cocoa-700 transition hover:text-crimson-700 sm:inline-flex">
                                    Masuk
                                </Link>
                                <Link href="/register" className="ui-btn ui-btn-primary ui-btn-sm">
                                    Buat Gratis
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                <div className="no-scrollbar flex gap-4 overflow-x-auto border-t border-cream-200 px-4 py-2 text-xs font-medium text-cocoa-600 md:hidden">
                    {HUB_LINKS.map((item) => (
                        <Link key={item.href} href={item.href} className="shrink-0 hover:text-crimson-700">
                            {item.label}
                        </Link>
                    ))}
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
                <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-cocoa-500">
                    <Link href="/" className="transition hover:text-crimson-700">
                        Beranda
                    </Link>
                    {breadcrumbs.map((crumb) => (
                        <span key={crumb.label} className="inline-flex items-center gap-1.5">
                            <span aria-hidden="true">/</span>
                            {crumb.href ? (
                                <Link href={crumb.href} className="transition hover:text-crimson-700">
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="font-medium text-cocoa-800">{crumb.label}</span>
                            )}
                        </span>
                    ))}
                </nav>

                {children}
            </main>

            <SiteFooter footer={footer} chatHref={chatHref} />
        </div>
    );
}
