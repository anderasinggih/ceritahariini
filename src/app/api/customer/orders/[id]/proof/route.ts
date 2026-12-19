import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, paymentConfirmations } from '@/db/schema';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';
import { saveUploadedFile } from '@/lib/media';

export async function POST(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const { id } = await context.params;
    const orderId = parseInt(id, 10);
    const rows = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    const order = rows[0];
    if (!order || order.userId !== auth.user.id) {
        return jsonError('Pesanan tidak ditemukan.', 404);
    }
    if (order.status === 'paid') {
        return jsonError('Pesanan ini sudah lunas.', 422);
    }

    const form = await request.formData();
    const payerName = String(form.get('payer_name') || '').trim();
    const transferAmount = parseInt(String(form.get('transfer_amount') || order.totalAmount), 10);
    const note = String(form.get('note') || '').trim().slice(0, 255) || null;
    const proof = form.get('proof_image');

    if (!payerName) {
        return jsonError('Nama pengirim wajib diisi.', 422);
    }
    if (!(proof instanceof File) || proof.size === 0) {
        return jsonError('Unggah foto bukti pembayaran.', 422);
    }
    if (proof.size > 6 * 1024 * 1024) {
        return jsonError('Ukuran bukti transfer maksimal 6 MB.', 422);
    }

    const ext = proof.name.split('.').pop() || 'jpg';
    const buf = Buffer.from(await proof.arrayBuffer());
    const savedPath = await saveUploadedFile(buf, `orders/${order.id}`, ext);

    await db.transaction(async (tx) => {
        await tx.insert(paymentConfirmations).values({
            orderId: order.id,
            payerName,
            transferAmount: Number.isFinite(transferAmount) && transferAmount > 0 ? transferAmount : order.totalAmount,
            proofImagePath: savedPath,
            note,
        });
        await tx.update(orders).set({ status: 'pending_verification', rejectionReason: null }).where(eq(orders.id, order.id));
    });

    return jsonOk({ ok: true, message: 'Bukti pembayaran berhasil dikirim. Admin akan segera memverifikasi.' });
}
