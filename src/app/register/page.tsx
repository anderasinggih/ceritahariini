'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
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
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, phone: phone || null, password }),
            });
            const raw = await res.text();
            let data: { error?: string; redirectTo?: string } = {};
            try {
                data = raw ? JSON.parse(raw) : {};
            } catch {
                data = {};
            }
            if (!res.ok) {
                setError(data.error || 'Gagal mendaftar. Silakan coba lagi.');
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
                    <h1 className="mt-4 text-xl font-semibold text-cocoa-900">Buat Akun Gratis</h1>
                    <p className="mt-1 text-xs text-cocoa-500">Mulai susun undangan dulu, bayar saat siap dikirim.</p>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800">{error}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="ui-label">Nama Lengkap</label>
                        <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="ui-input mt-1.5" placeholder="Raka Pratama" />
                    </div>
                    <div>
                        <label htmlFor="email" className="ui-label">Email</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="ui-input mt-1.5" placeholder="nama@email.com" />
                    </div>
                    <div>
                        <label htmlFor="phone" className="ui-label">Nomor WhatsApp (opsional)</label>
                        <input id="phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="ui-input mt-1.5" placeholder="081234567890" />
                    </div>
                    <div>
                        <label htmlFor="password" className="ui-label">Kata Sandi</label>
                        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="ui-input mt-1.5" placeholder="Minimal 8 karakter" />
                    </div>
                    <button type="submit" disabled={busy} className="ui-btn ui-btn-primary ui-btn-md w-full">
                        {busy ? 'Mendaftar...' : 'Daftar Sekarang'}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-cocoa-500">
                    Sudah punya akun?{' '}
                    <Link href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login'} className="font-semibold text-crimson-700 underline underline-offset-4">
                        Masuk
                    </Link>
                </p>
            </div>
        </div>
    );
}
