'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export interface ChatMsgItem {
    id: number;
    sender_role: 'admin' | 'customer';
    body: string;
    read: boolean;
    time: string;
    date: string;
}

export interface ChatConvItem {
    id: number;
    userName: string;
    userEmail: string;
    userPhone: string | null;
    unreadCount: number;
    lastTime: string;
    lastBody: string;
}

interface FullscreenChatProps {
    mode: 'admin' | 'customer';
    siteName: string;
    conversations?: ChatConvItem[];
    activeConvId?: number | null;
    initialMessages: ChatMsgItem[];
}

export function FullscreenChat({
    mode,
    siteName,
    conversations = [],
    activeConvId = null,
    initialMessages,
}: FullscreenChatProps) {
    const [dark, setDark] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(activeConvId);
    const [mobileInRoom, setMobileInRoom] = useState(mode === 'customer' || activeConvId !== null);
    const [search, setSearch] = useState('');
    const [messages, setMessages] = useState<ChatMsgItem[]>(initialMessages);
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const scrollerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const stored = window.localStorage.getItem('ceritahari_dashboard_theme') === 'dark';
        setDark(stored);
        document.documentElement.classList.add('chat-root');
        document.documentElement.classList.toggle('dark', stored);
        return () => {
            document.documentElement.classList.remove('chat-root', 'dark');
        };
    }, []);

    const toggleDark = () => {
        const next = !dark;
        setDark(next);
        window.localStorage.setItem('ceritahari_dashboard_theme', next ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', next);
    };

    const scrollBottom = () => {
        const el = scrollerRef.current;
        if (window.innerWidth >= 1024) {
            if (el) {
                el.scrollTop = el.scrollHeight;
            }
            return;
        }
        window.scrollTo({ top: document.documentElement.scrollHeight });
    };

    useEffect(() => {
        scrollBottom();
    }, [messages.length, selectedId]);

    useEffect(() => {
        const endpoint = mode === 'customer'
            ? '/api/customer/chat'
            : selectedId
              ? `/api/admin/chat/${selectedId}`
              : null;
        if (!endpoint) {
            return;
        }

        const pull = async () => {
            try {
                const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
                if (!res.ok) return;
                const data = await res.json();
                if (Array.isArray(data.messages)) {
                    setMessages(data.messages);
                }
            } catch {
                return;
            }
        };

        pull();
        const timer = window.setInterval(pull, 3000);
        return () => window.clearInterval(timer);
    }, [mode, selectedId]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const body = draft.trim();
        if (!body || sending) return;
        const endpoint = mode === 'customer'
            ? '/api/customer/chat'
            : selectedId
              ? `/api/admin/chat/${selectedId}`
              : null;
        if (!endpoint) return;

        setSending(true);
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ body }),
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data.message) {
                setMessages((prev) => [...prev, data.message]);
                setDraft('');
            }
        } finally {
            setSending(false);
        }
    };

    const activeConv = conversations.find((c) => c.id === selectedId) ?? null;
    const filteredConvs = search.trim() === ''
        ? conversations
        : conversations.filter((c) =>
              `${c.userName} ${c.userEmail} ${c.userPhone || ''}`.toLowerCase().includes(search.toLowerCase()),
          );
    const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

    const ThemeIconButton = (
        <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? 'Mode Terang' : 'Mode Gelap'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-crimson-700 transition hover:bg-crimson-100 dark:bg-[#232329] dark:text-amber-300 dark:hover:bg-[#2e2e35]"
        >
            {dark ? (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            ) : (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
            )}
        </button>
    );

    const renderMessages = () => (
        <div ref={scrollerRef} className="chat-wa-wallpaper min-h-0 min-w-0 flex-1 px-3.5 py-5 sm:px-8 lg:overflow-x-hidden lg:overflow-y-auto">
            <div className={`${mode === 'customer' ? 'mx-auto max-w-3xl' : ''} space-y-2.5`}>
                {messages.length === 0 && (
                    <div className="mx-auto my-10 max-w-xs rounded-2xl bg-white/95 px-4 py-4 text-center text-xs text-cocoa-500 shadow-sm dark:bg-[#19191f] dark:text-zinc-400">
                        {mode === 'customer' ? 'Halo, ada yang bisa kami bantu? Tulis pesan di bawah.' : 'Belum ada pesan di percakapan ini.'}
                    </div>
                )}
                {messages.map((msg, idx) => {
                    const isMine = msg.sender_role === mode;
                    const showDate = idx === 0 || messages[idx - 1].date !== msg.date;
                    return (
                        <div key={msg.id}>
                            {showDate && (
                                <div className="my-3 flex justify-center">
                                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-cocoa-500 shadow-xs dark:bg-[#1c1c22] dark:text-zinc-400">
                                        {msg.date}
                                    </span>
                                </div>
                            )}
                            <div className={`flex min-w-0 ${isMine ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[82%] min-w-0 px-3.5 py-2 text-sm shadow-xs sm:max-w-[68%] ${
                                        isMine
                                            ? 'rounded-2xl rounded-tr-xs bg-crimson-700 text-white'
                                            : 'rounded-2xl rounded-tl-xs bg-white text-cocoa-900 dark:bg-[#1e1e24] dark:text-zinc-100'
                                    }`}
                                >
                                    <div className="whitespace-pre-line break-words [overflow-wrap:anywhere] leading-relaxed">{msg.body}</div>
                                    <div
                                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                                            isMine ? 'text-crimson-100/90' : 'text-cocoa-400 dark:text-zinc-500'
                                        }`}
                                    >
                                        <span>{msg.time}</span>
                                        {isMine && <span>{msg.read ? '✓✓' : '✓'}</span>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    const renderComposer = () => (
        <form onSubmit={handleSend} className="safe-pb-composer sticky bottom-0 z-20 shrink-0 border-t border-cream-300 bg-white/90 px-3 pt-2.5 backdrop-blur-xl sm:px-6 lg:static dark:border-zinc-800 dark:bg-[#141418]/90">
            <div className={`${mode === 'customer' ? 'mx-auto max-w-3xl' : ''} flex min-w-0 items-end gap-2`}>
                <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                    rows={1}
                    placeholder={mode === 'admin' ? 'Ketik balasan...' : 'Ketik pesan...'}
                    className="max-h-32 min-w-0 flex-1 resize-none rounded-3xl border border-cream-300 bg-[#faf5f6] px-4 py-2.5 text-base text-cocoa-900 placeholder:text-cocoa-400 focus:border-crimson-600 focus:bg-white focus:outline-none sm:text-sm dark:border-zinc-700 dark:bg-[#1d1d23] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-crimson-500 dark:focus:bg-[#25252d]"
                />
                <button
                    type="submit"
                    disabled={sending || draft.trim() === ''}
                    aria-label="Kirim pesan"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-crimson-700 text-white shadow-md transition hover:bg-crimson-800 disabled:opacity-45"
                >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
        </form>
    );

    if (mode === 'customer') {
        return (
            <div className="chat-shell flex min-h-dvh w-full min-w-0 flex-col bg-[#f7f0f1] text-cocoa-900 lg:fixed lg:inset-0 lg:overflow-hidden dark:bg-[#0b0b0e] dark:text-zinc-100">
                <header className="safe-pt sticky top-0 z-20 shrink-0 border-b border-cream-300 bg-white/90 px-3.5 backdrop-blur-xl sm:px-6 lg:static dark:border-zinc-800 dark:bg-[#141418]/90">
                    <div className="flex h-16 items-center justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link href="/dashboard" aria-label="Kembali ke dashboard" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-cocoa-700 transition hover:bg-crimson-50 hover:text-crimson-700 dark:text-zinc-300 dark:hover:bg-[#232329]">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-crimson-700 text-xs font-semibold text-white">
                            CH
                        </div>
                        <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">Admin {siteName}</div>
                            <div className="truncate text-xs text-cocoa-500 dark:text-zinc-400">Siap membantu tema, edit, dan pembayaran</div>
                        </div>
                    </div>
                    {ThemeIconButton}
                    </div>
                </header>
                {renderMessages()}
                {renderComposer()}
            </div>
        );
    }

    return (
        <div className="chat-shell grid min-h-dvh w-full min-w-0 bg-white text-cocoa-900 lg:fixed lg:inset-0 lg:grid-cols-[360px_1fr] lg:overflow-hidden dark:bg-[#0f0f12] dark:text-zinc-100">
            <aside className={`${mobileInRoom ? 'hidden lg:flex' : 'flex'} min-h-dvh w-full min-w-0 flex-col border-r border-cream-300 bg-white lg:h-full lg:min-h-0 lg:overflow-hidden dark:border-zinc-800 dark:bg-[#141418]`}>
                <header className="safe-pt sticky top-0 z-20 shrink-0 border-b border-cream-300 bg-white/90 px-4 backdrop-blur-xl lg:static dark:border-zinc-800 dark:bg-[#141418]/90">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Link href="/admin" aria-label="Kembali ke dashboard" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-cocoa-700 transition hover:bg-crimson-50 hover:text-crimson-700 dark:text-zinc-300 dark:hover:bg-[#232329]">
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                </svg>
                            </Link>
                            <div className="flex items-center gap-2">
                                <h1 className="text-base font-semibold tracking-tight">Chat</h1>
                                {totalUnread > 0 && (
                                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-700 px-1.5 text-[11px] font-semibold text-white">
                                        {totalUnread}
                                    </span>
                                )}
                            </div>
                        </div>
                        {ThemeIconButton}
                    </div>
                </header>

                <div className="shrink-0 border-b border-cream-300 px-3.5 py-2.5 dark:border-zinc-800">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau nomor..."
                        className="w-full rounded-full border-0 bg-[#f6eff0] px-4 py-2 text-base text-cocoa-900 placeholder:text-cocoa-400 focus:ring-2 focus:ring-crimson-600 focus:outline-none sm:text-xs dark:bg-[#202026] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-[#25252d]"
                    />
                </div>

                <div className="flex-1 divide-y divide-cream-300/70 lg:overflow-y-auto dark:divide-zinc-800/80">
                    {filteredConvs.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center px-8 py-12 text-center">
                            <div className="text-sm font-medium text-cocoa-700 dark:text-zinc-300">Belum ada chat masuk</div>
                            <p className="mt-1 text-xs text-cocoa-500 dark:text-zinc-500">Pesan pelanggan akan tampil di sini secara otomatis.</p>
                        </div>
                    ) : (
                        filteredConvs.map((conv) => (
                            <button
                                key={conv.id}
                                type="button"
                                onClick={() => {
                                    setSelectedId(conv.id);
                                    setMobileInRoom(true);
                                }}
                                className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition ${
                                    selectedId === conv.id ? 'bg-crimson-50 dark:bg-[#222229]' : 'hover:bg-[#faf5f6] dark:hover:bg-[#1b1b21]'
                                }`}
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-crimson-700/12 text-xs font-semibold text-crimson-700 dark:bg-crimson-500/20 dark:text-crimson-200">
                                    {conv.userName.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="truncate text-sm font-semibold">{conv.userName}</span>
                                        <span className="shrink-0 text-[11px] text-cocoa-400 tabular-nums">{conv.lastTime}</span>
                                    </div>
                                    <div className="mt-0.5 flex items-center justify-between gap-2">
                                        <span className="truncate text-xs text-cocoa-500 dark:text-zinc-400">{conv.lastBody}</span>
                                        {conv.unreadCount > 0 && (
                                            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-crimson-700 px-1.5 text-[10px] font-semibold text-white">
                                                {conv.unreadCount}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </aside>

            <section className={`${mobileInRoom ? 'flex' : 'hidden lg:flex'} min-h-dvh w-full min-w-0 flex-col bg-[#f7f0f1] lg:h-full lg:min-h-0 lg:overflow-hidden dark:bg-[#0b0b0e]`}>
                {activeConv ? (
                    <>
                        <header className="safe-pt sticky top-0 z-20 shrink-0 border-b border-cream-300 bg-white/90 px-3.5 backdrop-blur-xl sm:px-4 lg:static dark:border-zinc-800 dark:bg-[#141418]/90">
                            <div className="flex h-16 items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setMobileInRoom(false)}
                                    aria-label="Daftar percakapan"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-cocoa-700 transition hover:bg-crimson-50 lg:hidden dark:text-zinc-300 dark:hover:bg-[#232329]"
                                >
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-crimson-700 text-xs font-semibold text-white">
                                    {activeConv.userName.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold">{activeConv.userName}</div>
                                    <div className="truncate text-xs text-cocoa-500 dark:text-zinc-400">
                                        {activeConv.userEmail}{activeConv.userPhone ? ` (${activeConv.userPhone})` : ''}
                                    </div>
                                </div>
                            </div>
                            <Link href="/admin" className="hidden shrink-0 rounded-full bg-crimson-50 px-3.5 py-1.5 text-xs font-medium text-crimson-700 transition hover:bg-crimson-100 lg:inline-flex dark:bg-[#232329] dark:text-zinc-200 dark:hover:bg-[#2e2e35]">
                                Dashboard
                            </Link>
                            </div>
                        </header>
                        {renderMessages()}
                        {renderComposer()}
                    </>
                ) : (
                    <div className="chat-wa-wallpaper flex flex-1 flex-col items-center justify-center px-8 text-center">
                        <BrandLogo size="md" />
                        <p className="mt-3 max-w-xs text-xs leading-relaxed text-cocoa-500 dark:text-zinc-400">
                            Pilih pelanggan di sebelah kiri untuk membaca dan membalas pesan.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}
