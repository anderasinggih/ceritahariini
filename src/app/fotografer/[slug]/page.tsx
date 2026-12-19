import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { Camera, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { db } from '@/db';
import { photographers } from '@/db/schema';
import { mediaUrl, toWhatsappIntl } from '@/lib/format';
import { buildInstagramProfileUrl } from '@/lib/instagram';
import { SEO_APP_URL } from '@/lib/seo-content';
import { SeoShell } from '@/components/seo/SeoShell';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const rows = await db.select().from(photographers).where(eq(photographers.slug, slug)).limit(1);
    const p = rows[0];
    if (!p || !p.isPublished) {
        return { title: 'Fotografer Tidak Ditemukan' };
    }
    return {
        title: `${p.name} — Fotografer ${p.area}`,
        description: p.bio || `Rekomendasi fotografer ${p.name} di area ${p.area}. Lihat portofolio Instagram dan kontak WhatsApp.`,
        alternates: { canonical: `${SEO_APP_URL}/fotografer/${p.slug}` },
    };
}

export default async function FotograferDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const rows = await db.select().from(photographers).where(eq(photographers.slug, slug)).limit(1);
    const p = rows[0];
    if (!p || !p.isPublished) {
        notFound();
    }

    const coverUrl = mediaUrl(p.coverImagePath);
    const embeds = Array.isArray(p.instagramEmbedUrls) ? p.instagramEmbedUrls : [];
    const igProfileUrl = buildInstagramProfileUrl(p.instagramHandle);
    const waUrl = p.whatsapp
        ? `https://wa.me/${toWhatsappIntl(p.whatsapp)}?text=${encodeURIComponent(`Halo ${p.name}, saya melihat profil Anda di Cerita Hari Ini. Boleh tanya jadwal & paket foto?`)}`
        : null;

    const structuredData = [
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SEO_APP_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Fotografer', item: `${SEO_APP_URL}/fotografer` },
                { '@type': 'ListItem', position: 3, name: p.name, item: `${SEO_APP_URL}/fotografer/${p.slug}` },
            ],
        },
        {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: p.name,
            jobTitle: p.specialty || 'Fotografer',
            address: { '@type': 'PostalAddress', addressLocality: p.area, addressCountry: 'ID' },
            url: `${SEO_APP_URL}/fotografer/${p.slug}`,
        },
    ];

    return (
        <SeoShell breadcrumbs={[{ label: 'Fotografer', href: '/fotografer' }, { label: p.name }]}>
            <JsonLd data={structuredData} />

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-4">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-cream-300 bg-crimson-50/60">
                        {coverUrl ? (
                            <img src={coverUrl} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-crimson-700/60">
                                <Camera className="h-10 w-10" aria-hidden="true" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-4 lg:col-span-8">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-crimson-50 px-3 py-1 text-xs font-medium text-crimson-700">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{p.area}</span>
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                        {p.name}
                    </h1>
                    {p.specialty && <div className="text-sm font-medium text-cocoa-600">{p.specialty}</div>}
                    {p.priceStartLabel && <div className="text-base font-semibold text-crimson-700">{p.priceStartLabel}</div>}
                    {p.bio && <p className="max-w-2xl text-sm leading-relaxed text-cocoa-700">{p.bio}</p>}

                    <div className="flex flex-wrap gap-3 pt-2">
                        {waUrl && (
                            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-md px-5">
                                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                <span>Chat WhatsApp</span>
                            </a>
                        )}
                        {igProfileUrl && (
                            <a href={igProfileUrl} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary ui-btn-md px-5">
                                <Instagram className="h-4 w-4" aria-hidden="true" />
                                <span>@{p.instagramHandle}</span>
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <section className="mt-12 border-t border-cream-200 pt-10">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold text-cocoa-900">Portofolio Instagram</h2>
                    <Link href="/fotografer" className="text-xs font-semibold text-crimson-700 hover:underline">
                        Semua fotografer →
                    </Link>
                </div>

                {embeds.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-cream-300/80 bg-crimson-50/35 p-6 text-sm text-cocoa-600">
                        Belum ada embed portofolio.{igProfileUrl ? ' Kunjungi profil Instagram di atas untuk melihat karya lengkapnya.' : ''}
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {embeds.map((embedUrl) => (
                            <div key={embedUrl} className="overflow-hidden rounded-2xl border border-cream-300/80 bg-white">
                                <iframe
                                    src={embedUrl}
                                    title={`Portofolio ${p.name}`}
                                    loading="lazy"
                                    className="h-[520px] w-full border-0"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                />
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </SeoShell>
    );
}
