'use client';

import { useEffect, useRef } from 'react';

interface ThemeMapProps {
    lat: number;
    lng: number;
    venueName: string;
    mapUrl?: string | null;
    toneClass: string;
}

export function ThemeMap({ lat, lng, venueName, mapUrl, toneClass }: ThemeMapProps) {
    const boxRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const el = boxRef.current;
        if (!el || Number.isNaN(lat) || Number.isNaN(lng)) {
            return;
        }
        let mapInstance: import('leaflet').Map | null = null;
        let cancelled = false;

        import('leaflet').then((L) => {
            if (cancelled || !boxRef.current) {
                return;
            }
            const map = L.map(boxRef.current, {
                center: [lat, lng],
                zoom: 15,
                scrollWheelZoom: false,
                attributionControl: false,
            });
            mapInstance = map;

            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
            }).addTo(map);

            const icon = L.divIcon({
                className: '',
                html: '<div class="theme-map-pin"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg></div>',
                iconSize: [34, 34],
                iconAnchor: [17, 34],
            });

            const marker = L.marker([lat, lng], { icon }).addTo(map);
            marker.bindPopup(venueName);
            marker.on('click', () => {
                if (mapUrl) {
                    window.open(mapUrl, '_blank', 'noopener,noreferrer');
                }
            });

            window.setTimeout(() => {
                map.invalidateSize();
            }, 300);
        });

        return () => {
            cancelled = true;
            if (mapInstance) {
                mapInstance.remove();
            }
        };
    }, [lat, lng, venueName, mapUrl]);

    return <div ref={boxRef} className={`theme-map-box ${toneClass}`} />;
}
