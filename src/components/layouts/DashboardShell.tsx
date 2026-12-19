'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
    Activity,
    CalendarHeart,
    Camera,
    Download,
    Home,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageCircle,
    Moon,
    Music,
    Palette,
    PlusCircle,
    QrCode,
    Receipt,
    Settings,
    ShoppingBag,
    Sparkles,
    Star,
    Sun,
    Tag,
    UserCheck,
    Users,
    X,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface DashboardShellProps {
    title: string;
    area: 'admin' | 'customer';
    user: { name: string; email: string; role: 'admin' | 'customer' };
    unreadChatCount: number;
    pendingPaymentsCount?: number;
    children: React.ReactNode;
}

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: string }>;
}

export function DashboardShell({
    title,
    area,
    user,
    unreadChatCount,
    pendingPaymentsCount = 0,
    children,
}: DashboardShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [dark, setDark] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

    const isEditorRoute = /^\/invitations\/\d+\/edit$/.test(pathname);

    useEffect(() => {
        const stored = window.localStorage.getItem('ceritahari_dashboard_theme') === 'dark';
        setDark(stored);
        document.documentElement.classList.add('dashboard-root');
        document.documentElement.classList.toggle('dark', stored);

        const onPrompt = (e: Event) => {
            e.preventDefault();
            setInstallPrompt(e as BeforeInstallPromptEvent);
        };
        const onInstalled = () => setInstallPrompt(null);

        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            document.documentElement.classList.remove('dashboard-root', 'dark');
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    useEffect(() => {
        setMobileNavOpen(false);
    }, [pathname]);

    const toggleDark = () => {
        const next = !dark;
        setDark(next);
        window.localStorage.setItem('ceritahari_dashboard_theme', next ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', next);
    };

    const triggerInstall = async () => {
        if (!installPrompt) return;
        await installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
    };

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.assign('/');
    };

    const isActive = (href: string, exact = false) =>
        exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

    const navLinkClass = (href: string, exact = false) =>
        `ui-nav-link flex items-center gap-2.5 ${isActive(href, exact) ? 'ui-nav-link-active' : ''}`;

    const sheetTileClass = (href: string, exact = false) =>
        `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
            isActive(href, exact)
                ? 'bg-crimson-700 text-white shadow-sm'
                : 'bg-cream-200/70 text-cocoa-800 hover:bg-cream-300/70 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-800'
        }`;

    return (
        <div className="ui-shell-dashboard full-lvh lg:grid lg:grid-cols-[236px_1fr]">
            <aside className="hidden border-r border-cream-300 bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col dark:border-zinc-800 dark:bg-[#141418]">
                <div className="flex h-16 items-center justify-between border-b border-cream-300 px-5 dark:border-zinc-800">
                    <Link href={area === 'admin' ? '/admin' : '/dashboard'} className="flex items-center">
                        <BrandLogo size="sm" />
                    </Link>
                    {area === 'admin' && (
                        <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-semibold text-crimson-700 dark:bg-[#232329] dark:text-crimson-300">
                            Admin
                        </span>
                    )}
                </div>

                <nav className="flex-1 space-y-0.5 overflow-y-auto p-3.5">
                    {area === 'admin' ? (
                        <>
                            <Link href="/admin" className={navLinkClass('/admin', true)}>
                                <LayoutDashboard className="h-4 w-4 shrink-0" />
                                <span>Ringkasan</span>
                            </Link>
                            <Link href="/admin/chat" className={`${navLinkClass('/admin/chat')} justify-between`}>
                                <span className="flex items-center gap-2.5">
                                    <MessageCircle className="h-4 w-4 shrink-0" />
                                    <span>Chat</span>
                                </span>
                                {unreadChatCount > 0 && (
                                    <span className="rounded-full bg-crimson-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                                        {unreadChatCount}
                                    </span>
                                )}
                            </Link>
                            <Link href="/admin/payments" className={`${navLinkClass('/admin/payments')} justify-between`}>
                                <span className="flex items-center gap-2.5">
                                    <Receipt className="h-4 w-4 shrink-0" />
                                    <span>Transaksi</span>
                                </span>
                                {pendingPaymentsCount > 0 && (
                                    <span className="rounded-full bg-crimson-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                                        {pendingPaymentsCount}
                                    </span>
                                )}
                            </Link>
                            <Link href="/admin/crm" className={navLinkClass('/admin/crm')}>
                                <UserCheck className="h-4 w-4 shrink-0" />
                                <span>CRM Pelanggan</span>
                            </Link>
                            <Link href="/admin/invitations" className={navLinkClass('/admin/invitations')}>
                                <Sparkles className="h-4 w-4 shrink-0" />
                                <span>Undangan</span>
                            </Link>
                            <Link href="/admin/users" className={navLinkClass('/admin/users')}>
                                <Users className="h-4 w-4 shrink-0" />
                                <span>Akun Pengguna</span>
                            </Link>
                            <Link href="/admin/logs" className={navLinkClass('/admin/logs')}>
                                <Activity className="h-4 w-4 shrink-0" />
                                <span>Log Aktivitas</span>
                            </Link>
                            <div className="px-3 pt-4 pb-1 text-[11px] font-medium text-cocoa-400 dark:text-zinc-500">Katalog</div>
                            <Link href="/admin/promos" className={navLinkClass('/admin/promos')}>
                                <Tag className="h-4 w-4 shrink-0" />
                                <span>Promo</span>
                            </Link>
                            <Link href="/admin/event-types" className={navLinkClass('/admin/event-types')}>
                                <CalendarHeart className="h-4 w-4 shrink-0" />
                                <span>Jenis Acara</span>
                            </Link>
                            <Link href="/admin/themes" className={navLinkClass('/admin/themes')}>
                                <Palette className="h-4 w-4 shrink-0" />
                                <span>Tema</span>
                            </Link>
                            <Link href="/admin/music-tracks" className={navLinkClass('/admin/music-tracks')}>
                                <Music className="h-4 w-4 shrink-0" />
                                <span>Musik</span>
                            </Link>
                            <Link href="/admin/testimonials" className={navLinkClass('/admin/testimonials')}>
                                <Star className="h-4 w-4 shrink-0" />
                                <span>Ulasan</span>
                            </Link>
                            <Link href="/admin/photographers" className={navLinkClass('/admin/photographers')}>
                                <Camera className="h-4 w-4 shrink-0" />
                                <span>Fotografer</span>
                            </Link>
                            <div className="px-3 pt-4 pb-1 text-[11px] font-medium text-cocoa-400 dark:text-zinc-500">Pengaturan</div>
                            <Link href="/admin/qris" className={navLinkClass('/admin/qris')}>
                                <QrCode className="h-4 w-4 shrink-0" />
                                <span>QRIS Statis</span>
                            </Link>
                            <Link href="/admin/settings" className={navLinkClass('/admin/settings')}>
                                <Settings className="h-4 w-4 shrink-0" />
                                <span>Situs</span>
                            </Link>
                            <Link href="/dashboard" className="ui-nav-link mt-3 flex items-center gap-2.5">
                                <Sparkles className="h-4 w-4 shrink-0" />
                                <span>Studio Saya</span>
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link href="/dashboard" className={navLinkClass('/dashboard', true)}>
                                <LayoutDashboard className="h-4 w-4 shrink-0" />
                                <span>Undangan Saya</span>
                            </Link>
                            <Link href="/invitations/create" className={navLinkClass('/invitations/create', true)}>
                                <PlusCircle className="h-4 w-4 shrink-0" />
                                <span>Buat Undangan</span>
                            </Link>
                            <Link href="/orders" className={navLinkClass('/orders')}>
                                <ShoppingBag className="h-4 w-4 shrink-0" />
                                <span>Pesanan</span>
                            </Link>
                            <Link href="/chat" className={`${navLinkClass('/chat')} justify-between`}>
                                <span className="flex items-center gap-2.5">
                                    <MessageCircle className="h-4 w-4 shrink-0" />
                                    <span>Chat Admin</span>
                                </span>
                                {unreadChatCount > 0 && (
                                    <span className="rounded-full bg-crimson-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                                        {unreadChatCount}
                                    </span>
                                )}
                            </Link>
                            {user.role === 'admin' && (
                                <Link href="/admin" className="ui-nav-link mt-3 flex items-center gap-2.5">
                                    <Settings className="h-4 w-4 shrink-0" />
                                    <span>Panel Admin</span>
                                </Link>
                            )}
                        </>
                    )}
                </nav>

                <div className="border-t border-cream-300 p-4 dark:border-zinc-800">
                    <div className="mb-3 text-xs">
                        <div className="truncate font-medium text-cocoa-900 dark:text-zinc-100">{user.name}</div>
                        <div className="truncate text-cocoa-500 dark:text-zinc-400">{user.email}</div>
                    </div>
                    <button type="button" onClick={handleLogout} className="ui-btn ui-btn-secondary ui-btn-sm w-full">
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Keluar</span>
                    </button>
                </div>
            </aside>

            <div className="flex min-w-0 flex-col">
                <div className="safe-pt-header px-3 sm:px-4 lg:sticky lg:top-0 lg:z-30 lg:px-8">
                    <header className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-cream-300/90 bg-white/92 px-3 shadow-[0_10px_30px_-16px_rgba(24,24,27,0.28)] backdrop-blur-md sm:px-4 lg:h-16 dark:border-zinc-800/90 dark:bg-[#17171c]/92">
                        <div className="flex min-w-0 items-center gap-2.5">
                            {isEditorRoute && (
                                <Link
                                    href="/dashboard"
                                    aria-label="Kembali ke Dashboard"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700 lg:hidden dark:bg-[#232329] dark:text-zinc-200"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                </Link>
                            )}
                            <div className="min-w-0">
                                <div className="truncate text-[11px] font-medium text-cocoa-400 dark:text-zinc-500">
                                    {area === 'admin' ? 'Panel Admin' : 'Studio Pelanggan'}
                                </div>
                                <h1 className="truncate text-sm font-semibold tracking-tight text-cocoa-900 sm:text-base dark:text-zinc-100">
                                    {title}
                                </h1>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            {installPrompt && (
                                <button
                                    type="button"
                                    onClick={triggerInstall}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-700 px-3 py-2 text-xs font-medium text-white transition hover:bg-crimson-800"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Pasang</span>
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={toggleDark}
                                aria-label={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                                title={dark ? 'Mode Terang' : 'Mode Gelap'}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700 transition hover:bg-crimson-100 dark:bg-[#232329] dark:text-amber-300 dark:hover:bg-[#2e2e35]"
                            >
                                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                            </button>
                            <Link
                                href="/"
                                aria-label="Beranda"
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-cocoa-600 transition hover:bg-crimson-50 hover:text-crimson-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            >
                                <Home className="h-4 w-4" />
                                <span className="hidden sm:inline">Beranda</span>
                            </Link>
                        </div>
                    </header>
                </div>

                <main className={`mx-auto w-full min-w-0 max-w-6xl flex-1 ${isEditorRoute ? 'px-3 py-3 pb-24 sm:p-5 lg:p-6' : 'safe-pb-nav p-4 sm:p-5 lg:p-8'}`}>
                    {children}
                </main>
            </div>

            <AnimatePresence>
                {mobileNavOpen && (
                    <motion.div
                        key="dash-mobile-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 lg:hidden"
                        onClick={() => setMobileNavOpen(false)}
                    >
                        <motion.div
                            key="dash-mobile-sheet"
                            initial={{ opacity: 0, y: 28, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 24, scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="w-full max-w-md max-h-[80dvh] overflow-y-auto rounded-3xl border border-cream-300 bg-white p-4 shadow-[0_24px_60px_-14px_rgba(24,24,27,0.38)] dark:border-zinc-700 dark:bg-[#1a1a20]"
                            onClick={(e) => e.stopPropagation()}
                        >
                        <div className="mb-3 flex items-center justify-between border-b border-cream-300 pb-2.5 dark:border-zinc-800">
                            <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-cocoa-900 dark:text-zinc-100">{user.name}</div>
                                <div className="truncate text-[11px] text-cocoa-500 dark:text-zinc-400">{user.email}</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileNavOpen(false)}
                                aria-label="Tutup menu"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-200 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {area === 'admin' ? (
                            <div className="space-y-3.5">
                                <div>
                                    <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-cocoa-400 dark:text-zinc-500">Operasional</div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <Link href="/admin/crm" className={sheetTileClass('/admin/crm')}>
                                            <UserCheck className="h-4 w-4 shrink-0" />
                                            <span>CRM Pelanggan</span>
                                        </Link>
                                        <Link href="/admin/invitations" className={sheetTileClass('/admin/invitations')}>
                                            <Sparkles className="h-4 w-4 shrink-0" />
                                            <span>Semua Undangan</span>
                                        </Link>
                                        <Link href="/admin/users" className={sheetTileClass('/admin/users')}>
                                            <Users className="h-4 w-4 shrink-0" />
                                            <span>Akun Pengguna</span>
                                        </Link>
                                        <Link href="/admin/logs" className={sheetTileClass('/admin/logs')}>
                                            <Activity className="h-4 w-4 shrink-0" />
                                            <span>Log Aktivitas</span>
                                        </Link>
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-cocoa-400 dark:text-zinc-500">Katalog</div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <Link href="/admin/promos" className={sheetTileClass('/admin/promos')}>
                                            <Tag className="h-4 w-4 shrink-0" />
                                            <span>Promo</span>
                                        </Link>
                                        <Link href="/admin/event-types" className={sheetTileClass('/admin/event-types')}>
                                            <CalendarHeart className="h-4 w-4 shrink-0" />
                                            <span>Jenis Acara</span>
                                        </Link>
                                        <Link href="/admin/themes" className={sheetTileClass('/admin/themes')}>
                                            <Palette className="h-4 w-4 shrink-0" />
                                            <span>Tema</span>
                                        </Link>
                                        <Link href="/admin/music-tracks" className={sheetTileClass('/admin/music-tracks')}>
                                            <Music className="h-4 w-4 shrink-0" />
                                            <span>Musik</span>
                                        </Link>
                                        <Link href="/admin/testimonials" className={sheetTileClass('/admin/testimonials')}>
                                            <Star className="h-4 w-4 shrink-0" />
                                            <span>Ulasan</span>
                                        </Link>
                                        <Link href="/admin/photographers" className={sheetTileClass('/admin/photographers')}>
                                            <Camera className="h-4 w-4 shrink-0" />
                                            <span>Fotografer</span>
                                        </Link>
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-cocoa-400 dark:text-zinc-500">Pengaturan</div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <Link href="/admin/qris" className={sheetTileClass('/admin/qris')}>
                                            <QrCode className="h-4 w-4 shrink-0" />
                                            <span>QRIS Statis</span>
                                        </Link>
                                        <Link href="/admin/settings" className={sheetTileClass('/admin/settings')}>
                                            <Settings className="h-4 w-4 shrink-0" />
                                            <span>Situs</span>
                                        </Link>
                                        <Link href="/dashboard" className={sheetTileClass('/dashboard')}>
                                            <Sparkles className="h-4 w-4 shrink-0" />
                                            <span>Studio Saya</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-1.5">
                                <Link href="/chat" className={sheetTileClass('/chat')}>
                                    <MessageCircle className="h-4 w-4 shrink-0" />
                                    <span>Chat Admin</span>
                                </Link>
                                {user.role === 'admin' && (
                                    <Link href="/admin" className={sheetTileClass('/admin')}>
                                        <Settings className="h-4 w-4 shrink-0" />
                                        <span>Panel Admin</span>
                                    </Link>
                                )}
                            </div>
                        )}

                        <div className="mt-4 border-t border-cream-300 pt-3 dark:border-zinc-800">
                            <button type="button" onClick={handleLogout} className="ui-btn ui-btn-secondary ui-btn-sm w-full">
                                <LogOut className="h-3.5 w-3.5" />
                                <span>Keluar</span>
                            </button>
                        </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isEditorRoute && (
                <nav className="safe-bottom-dock fixed left-1/2 z-40 grid w-[min(calc(100%-1.5rem),380px)] -translate-x-1/2 grid-cols-4 gap-1 rounded-full bg-white/88 p-1.5 shadow-[0_12px_36px_-10px_rgba(24,24,27,0.22)] ring-1 ring-black/5 backdrop-blur-xl lg:hidden dark:bg-[#1a1a20]/88 dark:ring-white/10">
                    {area === 'admin' ? (
                        <>
                            <Link
                                href="/admin"
                                onClick={() => setMobileNavOpen(false)}
                                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    isActive('/admin', true)
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <LayoutDashboard className="h-[18px] w-[18px]" />
                                <span>Ringkasan</span>
                            </Link>
                            <Link
                                href="/admin/chat"
                                onClick={() => setMobileNavOpen(false)}
                                className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    isActive('/admin/chat')
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <MessageCircle className="h-[18px] w-[18px]" />
                                <span>Chat</span>
                                {unreadChatCount > 0 && (
                                    <span className="absolute top-1 right-4 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson-600 px-1 text-[9px] font-semibold text-white ring-2 ring-white dark:ring-[#1a1a20]">
                                        {unreadChatCount}
                                    </span>
                                )}
                            </Link>
                            <Link
                                href="/admin/payments"
                                onClick={() => setMobileNavOpen(false)}
                                className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    isActive('/admin/payments')
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <Receipt className="h-[18px] w-[18px]" />
                                <span>Transaksi</span>
                                {pendingPaymentsCount > 0 && (
                                    <span className="absolute top-1 right-3 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson-600 px-1 text-[9px] font-semibold text-white ring-2 ring-white dark:ring-[#1a1a20]">
                                        {pendingPaymentsCount}
                                    </span>
                                )}
                            </Link>
                            <button
                                type="button"
                                onClick={() => setMobileNavOpen((p) => !p)}
                                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    mobileNavOpen
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <Menu className="h-[18px] w-[18px]" />
                                <span>Menu</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/dashboard"
                                onClick={() => setMobileNavOpen(false)}
                                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    isActive('/dashboard', true)
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <LayoutDashboard className="h-[18px] w-[18px]" />
                                <span>Undangan</span>
                            </Link>
                            <Link
                                href="/invitations/create"
                                onClick={() => setMobileNavOpen(false)}
                                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    isActive('/invitations/create', true)
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <PlusCircle className="h-[18px] w-[18px]" />
                                <span>Buat</span>
                            </Link>
                            <Link
                                href="/orders"
                                onClick={() => setMobileNavOpen(false)}
                                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    isActive('/orders')
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <ShoppingBag className="h-[18px] w-[18px]" />
                                <span>Pesanan</span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => setMobileNavOpen((p) => !p)}
                                className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition active:scale-95 ${
                                    mobileNavOpen
                                        ? 'bg-crimson-700/12 text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-300'
                                        : 'text-cocoa-600 dark:text-zinc-300'
                                }`}
                            >
                                <Menu className="h-[18px] w-[18px]" />
                                <span>Menu</span>
                                {unreadChatCount > 0 && (
                                    <span className="absolute top-1 right-3 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson-600 px-1 text-[9px] font-semibold text-white ring-2 ring-white dark:ring-[#1a1a20]">
                                        {unreadChatCount}
                                    </span>
                                )}
                            </button>
                        </>
                    )}
                </nav>
            )}
        </div>
    );
}
