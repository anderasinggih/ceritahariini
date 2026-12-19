import type { MetadataRoute } from 'next';
import { SEO_APP_URL } from '@/lib/seo-content';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: ['/', '/layanan', '/tema', '/acara', '/fitur', '/panduan', '/fotografer', '/harga', '/faq', '/demo/'],
                disallow: [
                    '/admin',
                    '/api/',
                    '/chat',
                    '/dashboard',
                    '/invitations/',
                    '/login',
                    '/orders',
                    '/preview/',
                    '/register',
                ],
            },
        ],
        sitemap: `${SEO_APP_URL}/sitemap.xml`,
    };
}
