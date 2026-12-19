'use client';

import Link from 'next/link';

export function GuestRecapPrint({ backHref }: { backHref: string }) {
    return (
        <div className="flex items-center gap-2 print:hidden">
            <Link href={backHref} className="ui-btn ui-btn-secondary ui-btn-sm">
                Kembali
            </Link>
            <button type="button" onClick={() => window.print()} className="ui-btn ui-btn-primary ui-btn-sm">
                Simpan PDF
            </button>
        </div>
    );
}
