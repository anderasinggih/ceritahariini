import Link from 'next/link';
import type { FooterData } from '@/lib/settings';
import { BrandLogo } from './BrandLogo';

interface SiteFooterProps {
    footer: FooterData;
    chatHref: string;
}

export function SiteFooter({ footer, chatHref }: SiteFooterProps) {
    return (
        <footer className="safe-pb bg-cocoa-950 text-white">
            <div className="h-1 w-full bg-crimson-700" />
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <BrandLogo variant="light" size="md" />
                        {footer.about && (
                            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{footer.about}</p>
                        )}
                        {footer.socials.length > 0 && (
                            <div className="mt-6 flex flex-wrap gap-2.5">
                                {footer.socials.map((social) => (
                                    <a
                                        key={social.key}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        title={social.label}
                                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-crimson-700"
                                    >
                                        {social.key === 'instagram' && (
                                            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                                <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                                                <circle cx="12" cy="12" r="4" />
                                                <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
                                            </svg>
                                        )}
                                        {social.key === 'tiktok' && (
                                            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                <path d="M14 4v10.2a3.6 3.6 0 11-3.6-3.6M14 4c.3 2.4 1.9 4 4.4 4.2" />
                                            </svg>
                                        )}
                                        {social.key === 'facebook' && (
                                            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                <path d="M14.5 21v-7.5h2.6l.5-3.2h-3.1V8.4c0-.9.4-1.7 1.8-1.7h1.4V3.9c-.3 0-1.2-.2-2.3-.2-2.4 0-4 1.5-4 4.1v2.5H8.3v3.2h2.6V21" />
                                            </svg>
                                        )}
                                        {social.key === 'youtube' && (
                                            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" viewBox="0 0 24 24">
                                                <rect x="2.8" y="5.5" width="18.4" height="13" rx="4" />
                                                <path d="M10 9.4v5.2l4.6-2.6z" fill="currentColor" />
                                            </svg>
                                        )}
                                        {social.key === 'x' && (
                                            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" viewBox="0 0 24 24">
                                                <path d="M4.5 4.5l15 15M19.5 4.5l-15 15" />
                                            </svg>
                                        )}
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    {footer.menuLinks.length > 0 && (
                        <div className="lg:col-span-2">
                            <div className="text-sm font-semibold">Jelajahi</div>
                            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
                                {footer.menuLinks.map((link) => (
                                    <li key={`${link.label}-${link.href}`}>
                                        <a href={link.href} className="transition hover:text-white">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {footer.contacts.length > 0 && (
                        <div className="lg:col-span-3">
                            <div className="text-sm font-semibold">Hubungi Kami</div>
                            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
                                {footer.contacts.map((contact) => (
                                    <li key={contact.type}>
                                        <a
                                            href={contact.href}
                                            target={contact.external ? '_blank' : undefined}
                                            rel={contact.external ? 'noopener noreferrer' : undefined}
                                            className="group inline-flex items-center gap-3 rounded-xl bg-white/5 px-3.5 py-2.5 transition hover:bg-crimson-700 hover:text-white"
                                        >
                                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 transition group-hover:bg-white/20">
                                                {contact.type === 'whatsapp' && (
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                        <path d="M4 20l1.2-4.1A8 8 0 1112 20a8 8 0 01-3.9-1L4 20z" />
                                                        <path d="M9.2 8.9c.2 2.1 2.7 4.8 5 5.2.6.1 1.2-.5 1.4-1l-1.6-.9-.8.6c-.9-.4-1.9-1.3-2.3-2.2l.6-.8-.8-1.6c-.5.2-1.1.7-.5 1z" />
                                                    </svg>
                                                )}
                                                {contact.type === 'email' && (
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                        <rect x="3" y="5" width="18" height="14" rx="3" />
                                                        <path d="M4 7l8 6 8-6" />
                                                    </svg>
                                                )}
                                                {contact.type === 'phone' && (
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                        <path d="M5 4h3l2 5-2.2 1.4a11 11 0 005.8 5.8L15 14l5 2v3a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z" />
                                                    </svg>
                                                )}
                                            </span>
                                            <span className="font-medium">{contact.label}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {(footer.address || footer.hours) && (
                        <div className="lg:col-span-3">
                            <div className="text-sm font-semibold">Kantor</div>
                            <div className="mt-4 space-y-3 text-sm text-white/70">
                                {footer.address && <p className="whitespace-pre-line leading-relaxed">{footer.address}</p>}
                                {footer.hours && (
                                    <p className="leading-relaxed">
                                        <span className="block text-xs text-white/50">Jam layanan</span>
                                        {footer.hours}
                                    </p>
                                )}
                                {footer.mapsUrl && (
                                    <a href={footer.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-white underline underline-offset-4">
                                        Lihat di peta
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
                    <span>{footer.copyright}</span>
                    <Link href={chatHref} className="font-medium text-white/80 underline underline-offset-4 hover:text-white">
                        Chat Admin Langsung
                    </Link>
                </div>
            </div>
        </footer>
    );
}
