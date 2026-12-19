import { and, eq, ne } from 'drizzle-orm';
import { db } from '@/db';
import { invitations, invitationSections } from '@/db/schema';
import { isReservedSlug, parseYouTubeId, slugify } from '@/lib/format';
import { jsonError, jsonOk, requireApiUser } from '@/lib/http';
import { OG_IMAGE_WIDTH } from '@/lib/og-image';
import { deleteUploadedFile, saveOptimizedImage, saveUploadedFile } from '@/lib/media';

async function loadOwned(invitationId: number, userId: number, isAdmin: boolean) {
    const rows = await db.select().from(invitations).where(eq(invitations.id, invitationId)).limit(1);
    const inv = rows[0];
    if (!inv) {
        return { error: jsonError('Undangan tidak ditemukan.', 404) };
    }
    if (!isAdmin && inv.userId !== userId) {
        return { error: jsonError('Anda tidak memiliki akses ke undangan ini.', 403) };
    }
    return { inv };
}

export async function PUT(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }

    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const owned = await loadOwned(invId, auth.user.id, auth.user.role === 'admin');
    if ('error' in owned) {
        return owned.error;
    }
    const { inv } = owned;

    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
        const form = await request.formData();
        const updates: Partial<typeof invitations.$inferInsert> = {};

        const coverFile = form.get('cover_image');
        if (coverFile instanceof File && coverFile.size > 0) {
            const buf = Buffer.from(await coverFile.arrayBuffer());
            const saved = await saveOptimizedImage(buf, `invitations/${inv.id}/covers`, 1400, 82);
            await deleteUploadedFile(inv.coverImagePath);
            updates.coverImagePath = saved;
        }

        const ogCoverFile = form.get('og_cover');
        if (ogCoverFile instanceof File && ogCoverFile.size > 0) {
            const buf = Buffer.from(await ogCoverFile.arrayBuffer());
            const saved = await saveOptimizedImage(buf, `invitations/${inv.id}/og-cover`, OG_IMAGE_WIDTH, 86);
            await deleteUploadedFile(inv.ogCoverPath);
            updates.ogCoverPath = saved;
        }
        if (form.get('clear_og_cover') === '1') {
            await deleteUploadedFile(inv.ogCoverPath);
            updates.ogCoverPath = null;
        }

        const videoFile = form.get('cover_video');
        if (videoFile instanceof File && videoFile.size > 0) {
            if (videoFile.size > 20 * 1024 * 1024) {
                return jsonError('Ukuran video sampul maksimal 20 MB.', 422);
            }
            const ext = videoFile.name.split('.').pop() || 'mp4';
            const buf = Buffer.from(await videoFile.arrayBuffer());
            const saved = await saveUploadedFile(buf, `invitations/${inv.id}/video`, ext);
            await deleteUploadedFile(inv.coverVideoPath);
            updates.coverVideoPath = saved;
        }

        const musicFile = form.get('custom_music');
        if (musicFile instanceof File && musicFile.size > 0) {
            if (musicFile.size > 12 * 1024 * 1024) {
                return jsonError('Ukuran file musik maksimal 12 MB.', 422);
            }
            const ext = musicFile.name.split('.').pop() || 'mp3';
            const buf = Buffer.from(await musicFile.arrayBuffer());
            const saved = await saveUploadedFile(buf, `invitations/${inv.id}/music`, ext);
            await deleteUploadedFile(inv.customMusicPath);
            updates.customMusicPath = saved;
            updates.youtubeMusicUrl = null;
        }

        if (Object.keys(updates).length > 0) {
            await db.update(invitations).set(updates).where(eq(invitations.id, inv.id));
        }

        return jsonOk({
            ok: true,
            coverImagePath: updates.coverImagePath ?? inv.coverImagePath,
            ogCoverPath: updates.ogCoverPath !== undefined ? updates.ogCoverPath : inv.ogCoverPath,
            coverVideoPath: updates.coverVideoPath ?? inv.coverVideoPath,
            customMusicPath: updates.customMusicPath ?? inv.customMusicPath,
        });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
        return jsonError('Payload tidak valid.', 422);
    }

    const updates: Partial<typeof invitations.$inferInsert> = {};

    if (typeof body.title === 'string' && body.title.trim() !== '') {
        updates.title = body.title.trim().slice(0, 160);
    }
    if (typeof body.slug === 'string' && body.slug.trim() !== '') {
        const cleanSlug = slugify(body.slug);
        if (cleanSlug.length < 3 || isReservedSlug(cleanSlug)) {
            return jsonError('Alamat tautan tidak valid.', 422);
        }
        const dup = await db
            .select({ id: invitations.id })
            .from(invitations)
            .where(and(eq(invitations.slug, cleanSlug), ne(invitations.id, inv.id)))
            .limit(1);
        if (dup.length > 0) {
            return jsonError('Alamat tautan sudah dipakai.', 422);
        }
        updates.slug = cleanSlug;
    }
    if (typeof body.themeId === 'number' && body.themeId > 0) {
        updates.themeId = body.themeId;
    }
    if (body.eventDate !== undefined) {
        updates.eventDate = body.eventDate ? String(body.eventDate).slice(0, 10) : null;
    }
    if (body.musicTrackId !== undefined) {
        updates.musicTrackId = body.musicTrackId ? Number(body.musicTrackId) : null;
    }
    if (body.youtubeMusicUrl !== undefined) {
        const rawYt = String(body.youtubeMusicUrl || '').trim();
        if (rawYt !== '') {
            try {
                parseYouTubeId(rawYt);
            } catch (err) {
                return jsonError(err instanceof Error ? err.message : 'Link YouTube tidak valid.', 422);
            }
            updates.youtubeMusicUrl = rawYt;
        } else {
            updates.youtubeMusicUrl = null;
        }
    }
    if (body.youtubeMusicStartSeconds !== undefined) {
        updates.youtubeMusicStartSeconds = Math.max(0, parseInt(String(body.youtubeMusicStartSeconds || 0), 10) || 0);
    }

    if (Object.keys(updates).length > 0) {
        await db.update(invitations).set(updates).where(eq(invitations.id, inv.id));
    }

    if (Array.isArray(body.sections)) {
        for (const sec of body.sections) {
            if (!sec || typeof sec.sectionKey !== 'string') {
                continue;
            }
            const [res] = await db
                .update(invitationSections)
                .set({
                    title: typeof sec.title === 'string' && sec.title.trim() !== '' ? sec.title.trim() : undefined,
                    isEnabled: typeof sec.isEnabled === 'boolean' ? sec.isEnabled : undefined,
                    sortOrder: typeof sec.sortOrder === 'number' ? sec.sortOrder : undefined,
                    contentJson: sec.contentJson && typeof sec.contentJson === 'object' ? sec.contentJson : undefined,
                })
                .where(and(eq(invitationSections.invitationId, inv.id), eq(invitationSections.sectionKey, sec.sectionKey)));

            if (res.affectedRows === 0) {
                await db.insert(invitationSections).values({
                    invitationId: inv.id,
                    sectionKey: sec.sectionKey,
                    title: typeof sec.title === 'string' && sec.title.trim() !== '' ? sec.title.trim() : 'Ucapan & Doa',
                    isEnabled: typeof sec.isEnabled === 'boolean' ? sec.isEnabled : true,
                    sortOrder: typeof sec.sortOrder === 'number' ? sec.sortOrder : 9,
                    contentJson: sec.contentJson && typeof sec.contentJson === 'object' ? sec.contentJson : {},
                });
            }
        }
    }

    return jsonOk({ ok: true, message: 'Perubahan undangan tersimpan.' });
}

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ('response' in auth) {
        return auth.response;
    }
    const { id } = await context.params;
    const invId = parseInt(id, 10);
    const owned = await loadOwned(invId, auth.user.id, auth.user.role === 'admin');
    if ('error' in owned) {
        return owned.error;
    }

    await db.delete(invitations).where(eq(invitations.id, invId));
    return jsonOk({ ok: true });
}
