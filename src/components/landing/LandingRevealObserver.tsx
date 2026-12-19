'use client';

import { useEffect } from 'react';

export function LandingRevealObserver() {
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('lp-reveal-in');
                        observer.unobserve(entry.target);
                    }
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -30px 0px' },
        );

        const scan = () => {
            document.querySelectorAll<HTMLElement>('[data-lp-reveal]:not(.lp-reveal-in)').forEach((el) => {
                observer.observe(el);
            });
        };

        scan();
        const mutation = new MutationObserver(() => scan());
        mutation.observe(document.body, { childList: true, subtree: true });

        return () => {
            mutation.disconnect();
            observer.disconnect();
        };
    }, []);

    return null;
}
