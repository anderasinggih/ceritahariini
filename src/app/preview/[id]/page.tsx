import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { invitations } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { hashVisitor, loadPublicInvitationView } from '@/lib/invitations';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';

export const dynamic = 'force-dynamic';

export default async function PreviewInvitationPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await requireUser();
    const { id } = await params;
    const invId = parseInt(id, 10);

    const rows = await db.select().from(invitations).where(eq(invitations.id, invId)).limit(1);
    const inv = rows[0];
    if (!inv) {
        notFound();
    }
    if (user.role !== 'admin' && inv.userId !== user.id) {
        redirect('/dashboard');
    }

    const h = await headers();
    const data = await loadPublicInvitationView({
        id: invId,
        visitorHash: hashVisitor('127.0.0.1', h.get('user-agent') || ''),
        isPreview: true,
    });
    if (!data) {
        notFound();
    }

    return <InvitationExperience data={data} />;
}
