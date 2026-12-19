'use client';

import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface AdminChartProps {
    type: 'line' | 'bar';
    labels: string[];
    label: string;
    data: number[];
}

export function AdminChart({ type, labels, label, data }: AdminChartProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const isDark = document.documentElement.classList.contains('dark');
        const tickColor = isDark ? '#a1a1aa' : '#6e6e78';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(24,24,27,0.06)';

        const chart = new Chart(canvas, {
            type,
            data: {
                labels,
                datasets: [
                    {
                        label,
                        data,
                        borderColor: '#851b2b',
                        backgroundColor: type === 'line' ? 'rgba(133,27,43,0.14)' : '#851b2b',
                        fill: type === 'line',
                        tension: 0.32,
                        borderRadius: type === 'bar' ? 8 : 0,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { ticks: { color: tickColor, font: { size: 11 } }, grid: { display: false } },
                    y: { beginAtZero: true, ticks: { color: tickColor, font: { size: 11 } }, grid: { color: gridColor } },
                },
            },
        });

        return () => {
            chart.destroy();
        };
    }, [data, label, labels, type]);

    return (
        <div className="relative h-56 w-full">
            <canvas ref={canvasRef} />
        </div>
    );
}
