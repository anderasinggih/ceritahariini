export async function compressImageClient(
    file: File,
    options?: { maxDimension?: number; quality?: number },
): Promise<File> {
    if (!file.type.startsWith('image/')) {
        return file;
    }

    const maxDim = options?.maxDimension ?? 1400;
    const quality = options?.quality ?? 0.8;

    let bitmap: ImageBitmap | null = null;
    let objectUrl = '';

    try {
        let srcWidth = 0;
        let srcHeight = 0;
        let drawSource: CanvasImageSource;

        if (typeof createImageBitmap === 'function') {
            bitmap = await createImageBitmap(file);
            srcWidth = bitmap.width;
            srcHeight = bitmap.height;
            drawSource = bitmap;
        } else {
            objectUrl = URL.createObjectURL(file);
            const img = await new Promise<HTMLImageElement>((resolve, reject) => {
                const el = new Image();
                el.onload = () => resolve(el);
                el.onerror = () => reject(new Error('Gagal membaca file gambar.'));
                el.src = objectUrl;
            });
            srcWidth = img.naturalWidth || img.width;
            srcHeight = img.naturalHeight || img.height;
            drawSource = img;
        }

        if (!srcWidth || !srcHeight) {
            return file;
        }

        const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight));
        const targetW = Math.max(1, Math.round(srcWidth * scale));
        const targetH = Math.max(1, Math.round(srcHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return file;
        }

        ctx.drawImage(drawSource, 0, 0, targetW, targetH);

        const blob = await new Promise<Blob | null>((resolve) => {
            canvas.toBlob((out) => resolve(out), 'image/jpeg', quality);
        });
        if (!blob) {
            return file;
        }

        if (scale === 1 && blob.size >= file.size) {
            return file;
        }

        const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
        return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
    } catch {
        return file;
    } finally {
        if (bitmap) {
            bitmap.close();
        }
        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }
    }
}
