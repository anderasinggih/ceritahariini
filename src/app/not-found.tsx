import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function NotFound() {
    return (
        <div className="ui-shell-public full-lvh flex items-center justify-center px-4 py-10">
            <div className="ui-card w-full max-w-md p-8 text-center">
                <div className="mx-auto flex w-fit justify-center">
                    <BrandLogo variant="crimson" size="md" />
                </div>
                <div className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700">Halaman Tidak Ditemukan</div>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-cocoa-900">Tautan ini tidak tersedia</h1>
                <p className="mt-3 text-sm leading-relaxed text-cocoa-600">
                    Alamat yang kamu buka mungkin salah, sudah dipindahkan, atau tidak lagi aktif.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                    <Link href="/" className="ui-btn ui-btn-primary ui-btn-md w-full">
                        Kembali ke Beranda
                    </Link>
                    <Link href="/login" className="ui-btn ui-btn-secondary ui-btn-md w-full">
                        Masuk ke Akun
                    </Link>
                </div>
            </div>
        </div>
    );
}
