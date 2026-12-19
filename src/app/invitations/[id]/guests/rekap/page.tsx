import { notFound, redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { guests, invitations } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { formatDateId, formatShortTime } from '@/lib/format';
import { GuestRecapPrint } from '@/components/customer/GuestRecapPrint';

export const dynamic = 'force-dynamic';

export default async function GuestRecapPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await requireUser();
    const { id } = await params;
    const invId = parseInt(id, 10);
    const invRows = await db.select().from(invitations).where(eq(invitations.id, invId)).limit(1);
    const inv = invRows[0];
    if (!inv) notFound();
    if (user.role !== 'admin' && inv.userId !== user.id) redirect('/dashboard');

    const guestRows = await db.select().from(guests).where(eq(guests.invitationId, invId)).orderBy(desc(guests.id));
    const total = guestRows.length;
    const attending = guestRows.filter((g) => g.rsvpStatus === 'attending').length;
    const declined = guestRows.filter((g) => g.rsvpStatus === 'declined').length;
    const pending = guestRows.filter((g) => g.rsvpStatus === 'pending').length;
    const checkedIn = guestRows.filter((g) => g.checkedInAt).length;
    const totalPax = guestRows.reduce((sum, g) => sum + (g.rsvpStatus === 'attending' ? g.attendingCount : 0), 0);

    return (
        <div className="min-h-screen bg-white px-4 py-8 text-zinc-900 sm:px-8">
            <div className="mx-auto max-w-5xl">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-5">
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson-700">Rekap Kehadiran</div>
                        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{inv.title}</h1>
                        <div className="mt-1 text-sm text-zinc-500">{inv.eventDate ? formatDateId(inv.eventDate) : 'Tanggal belum diatur'}</div>
                    </div>
                    <GuestRecapPrint backHref={`/invitations/${invId}/guests`} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {[
                        { label: 'Total Tamu', value: total },
                        { label: 'Hadir', value: attending },
                        { label: 'Berhalangan', value: declined },
                        { label: 'Menunggu', value: pending },
                        { label: 'Check-in', value: `${checkedIn} / ${totalPax} pax` },
                    ].map((item) => (
                        <div key={item.label} className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                            <div className="text-[11px] font-medium text-zinc-500">{item.label}</div>
                            <div className="mt-1 text-lg font-semibold tabular-nums text-zinc-900">{item.value}</div>
                        </div>
                    ))}
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-200">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-zinc-50 text-xs font-medium text-zinc-500">
                            <tr>
                                <th className="px-4 py-3">Nama</th>
                                <th className="px-4 py-3">RSVP</th>
                                <th className="px-4 py-3">Jumlah</th>
                                <th className="px-4 py-3">Sesi</th>
                                <th className="px-4 py-3">Check-in</th>
                                <th className="px-4 py-3">Catatan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200">
                            {guestRows.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-zinc-500">Belum ada data tamu.</td>
                                </tr>
                            ) : guestRows.map((g) => (
                                <tr key={g.id}>
                                    <td className="px-4 py-3 font-medium">{g.name}</td>
                                    <td className="px-4 py-3 text-zinc-600">{g.rsvpStatus === 'attending' ? 'Hadir' : g.rsvpStatus === 'declined' ? 'Berhalangan' : 'Menunggu'}</td>
                                    <td className="px-4 py-3 tabular-nums text-zinc-600">{g.attendingCount}/{g.quota}</td>
                                    <td className="px-4 py-3 text-zinc-600">{g.rsvpSession || '-'}</td>
                                    <td className="px-4 py-3 text-zinc-600">{g.checkedInAt ? formatShortTime(g.checkedInAt) : '-'}</td>
                                    <td className="px-4 py-3 text-zinc-600">{g.rsvpNote || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
