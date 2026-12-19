import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { musicTracks } from '@/db/schema';
import { parseYouTubeId } from '@/lib/format';
import { jsonError, jsonOk, requireApiAdmin } from '@/lib/http';
import { deleteUploadedFile, saveUploadedFile } from '@/lib/media';
import { recordActivity } from '@/lib/settings';

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const contentType = request.headers.get('content-type') || '';
    let title = '';
    let artist = '';
    let youtubeRaw = '';
    let startSeconds = 0;
    let filePath: string | null = null;

    if (contentType.includes('multipart/form-data')) {
        const form = await request.formData();
        title = String(form.get('title') || '').trim();
        artist = String(form.get('artist') || '').trim();
        youtubeRaw = String(form.get('youtube_url') || '').trim();
        startSeconds = Math.max(0, parseInt(String(form.get('start_seconds') || '0'), 10) || 0);
        const file = form.get('audio_file');
        if (file instanceof File && file.size > 0) {
            if (file.size > 12 * 1024 * 1024) {
                return jsonError('Ukuran file audio maksimal 12 MB.', 422);
            }
            const ext = file.name.split('.').pop() || 'mp3';
            const buf = Buffer.from(await file.arrayBuffer());
            filePath = await saveUploadedFile(buf, 'music', ext);
        }
    } else {
        const body = await request.json().catch(() => null);
        title = String(body?.title || '').trim();
        artist = String(body?.artist || '').trim();
        youtubeRaw = String(body?.youtubeUrl || '').trim();
        startSeconds = Math.max(0, parseInt(String(body?.startSeconds || '0'), 10) || 0);
    }

    if (!title || !artist) {
        return jsonError('Judul lagu dan nama artis wajib diisi.', 422);
    }

    let youtubeUrl: string | null = null;
    if (youtubeRaw) {
        try {
            parseYouTubeId(youtubeRaw);
            youtubeUrl = youtubeRaw;
        } catch (err) {
            return jsonError(err instanceof Error ? err.message : 'Link YouTube tidak valid.', 422);
        }
    }

    if (!youtubeUrl && !filePath) {
        return jsonError('Masukkan link YouTube atau unggah file audio.', 422);
    }

    const [res] = await db.insert(musicTracks).values({
        title,
        artist,
        filePath,
        youtubeUrl,
        startSeconds,
        isActive: true,
        sortOrder: 0,
    });

    await recordActivity({
        actorUserId: auth.user.id,
        module: 'music',
        action: 'create',
        entityType: 'music_track',
        entityId: String(res.insertId),
        summary: `Menambah musik ${title} (${artist})`,
    });

    return jsonOk({ id: res.insertId }, 201);
}

export async function PATCH(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const body = await request.json().catch(() => null);
    const id = parseInt(String(body?.id || 0), 10);
    const rows = await db.select().from(musicTracks).where(eq(musicTracks.id, id)).limit(1);
    if (!rows[0]) {
        return jsonError('Musik tidak ditemukan.', 404);
    }

    await db.update(musicTracks).set({ isActive: !rows[0].isActive }).where(eq(musicTracks.id, id));
    return jsonOk({ ok: true, isActive: !rows[0].isActive });
}

export async function DELETE(request: Request) {
    const auth = await requireApiAdmin();
    if ('response' in auth) {
        return auth.response;
    }

    const id = parseInt(new URL(request.url).searchParams.get('id') || '0', 10);
    const rows = await db.select().from(musicTracks).where(eq(musicTracks.id, id)).limit(1);
    if (rows[0]) {
        await deleteUploadedFile(rows[0].filePath);
        await db.delete(musicTracks).where(eq(musicTracks.id, id));
    }
    return jsonOk({ ok: true });
}
