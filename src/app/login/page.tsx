'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [nextPath, setNextPath] = useState('');

    useEffect(() => {
        document.documentElement.classList.add('dashboard-root');
        const params = new URLSearchParams(window.location.search);
        const rawNext = params.get('next') || '';
        if (rawNext.startsWith('/') && !rawNext.startsWith('//')) {
            setNextPath(rawNext);
        }
        return () => {
            document.documentElement.classList.remove('dashboard-root');
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const raw = await res.text();
            let data: { error?: string; redirectTo?: string } = {};
            try {
                data = raw ? JSON.parse(raw) : {};
            } catch {
                data = {};
            }
            if (!res.ok) {
                setError(data.error || 'Gagal masuk. Periksa koneksi atau coba lagi.');
                setBusy(false);
                return;
            }
            window.location.assign(nextPath || data.redirectTo || '/dashboard');
        } catch {
            setError('Terjadi gangguan koneksi ke server. Silakan coba lagi.');
            setBusy(false);
        }
    };

    return (
        <div className="ui-shell-dashboard full-lvh safe-py-stage flex items-center justify-center px-4">
            <div className="ui-card w-full max-w-md p-7 sm:p-8">
                <div className="mb-6 text-center">
                    <Link href="/" className="inline-flex">
                        <BrandLogo variant="crimson" size="md" />
                    </Link>
                    <h1 className="mt-4 text-xl font-semibold text-cocoa-900">Masuk ke Akun</h1>
                    <p className="mt-1 text-xs text-cocoa-500">Kelola undangan, daftar tamu, dan pesananmu.</p>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800">{error}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="ui-label">Email</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="ui-input mt-1.5" placeholder="nama@email.com" />
                    </div>
                    <div>
                        <label htmlFor="password" className="ui-label">Kata Sandi</label>
                        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="ui-input mt-1.5" placeholder="Kata sandi" />
                    </div>
                    <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md w-full">
                        {busy ? 'Memproses...' : 'Masuk'}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-cocoa-500">
                    Belum punya akun?{' '}
                    <Link href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : '/register'} className="font-semibold text-crimson-700 underline underline-offset-4">
                        Daftar Gratis
                    </Link>
                </p>
            </div>
        </div>
    );
}
