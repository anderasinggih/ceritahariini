import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = '/Users/lovinpeace/.gemini/antigravity/brain/610f0101-4b2f-45c3-8986-eb79ea387ced';
const OUT_DIR = path.resolve(process.cwd(), 'public/images/overlays');

fs.mkdirSync(OUT_DIR, { recursive: true });

async function removeOuterWhiteBackground(srcPath, outPath, maxWidth) {
    const { data, info } = await sharp(srcPath)
        .resize({ width: 900, withoutEnlargement: true })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

    const { width, height, channels } = info;
    const total = width * height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isNearWhite = (idx) => {
        const o = idx * channels;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        return lum > 228 && maxC - minC < 28;
    };

    const push = (x, y) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return;
        const idx = y * width + x;
        if (visited[idx]) return;
        if (!isNearWhite(idx)) return;
        visited[idx] = 1;
        queue[tail++] = idx;
    };

    for (let x = 0; x < width; x++) {
        push(x, 0);
        push(x, height - 1);
    }
    for (let y = 0; y < height; y++) {
        push(0, y);
        push(width - 1, y);
    }

    while (head < tail) {
        const idx = queue[head++];
        const x = idx % width;
        const y = (idx - x) / width;
        push(x - 1, y);
        push(x + 1, y);
        push(x, y - 1);
        push(x, y + 1);
    }

    for (let i = 0; i < total; i++) {
        if (visited[i]) {
            data[i * channels + 3] = 0;
        }
    }

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (visited[idx]) continue;
            const touchesBg =
                visited[idx - 1] ||
                visited[idx + 1] ||
                visited[idx - width] ||
                visited[idx + width];
            if (!touchesBg) continue;
            const o = idx * channels;
            const lum = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
            if (lum > 180) {
                const factor = Math.max(0, Math.min(1, (240 - lum) / 60));
                data[o + 3] = Math.round(data[o + 3] * factor);
            }
        }
    }

    await sharp(data, { raw: { width, height, channels } })
        .trim({ threshold: 10 })
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality: 84, alphaQuality: 92 })
        .toFile(outPath);

    const stat = fs.statSync(outPath);
    console.log(`${path.basename(outPath)}: ${Math.round(stat.size / 1024)} KB`);
}

async function removeBlackBackgroundToAlpha(srcPath, outPath, maxWidth) {
    const { data, info } = await sharp(srcPath)
        .resize({ width: 900, withoutEnlargement: true })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

    const { width, height, channels } = info;
    const total = width * height;
    for (let i = 0; i < total; i++) {
        const o = i * channels;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const lum = Math.max(r, g, b);
        if (lum <= 18) {
            data[o + 3] = 0;
        } else if (lum < 85) {
            const alpha = Math.round(((lum - 18) / 67) * 255);
            data[o + 3] = alpha;
        }
    }

    await sharp(data, { raw: { width, height, channels } })
        .trim({ threshold: 4 })
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality: 86, alphaQuality: 94 })
        .toFile(outPath);

    const stat = fs.statSync(outPath);
    console.log(`${path.basename(outPath)}: ${Math.round(stat.size / 1024)} KB (true alpha)`);
}

async function convertDirectWebp(srcPath, outPath, maxWidth, quality = 82) {
    await sharp(srcPath)
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality })
        .toFile(outPath);

    const stat = fs.statSync(outPath);
    console.log(`${path.basename(outPath)}: ${Math.round(stat.size / 1024)} KB`);
}

async function main() {
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'floral_white_gold_1797690921473.jpg'),
        path.join(OUT_DIR, 'floral-white-gold.webp'),
        560,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'floral_burgundy_1797690925729.jpg'),
        path.join(OUT_DIR, 'floral-burgundy.webp'),
        760,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'floral_porcelain_blue_1797690924714.jpg'),
        path.join(OUT_DIR, 'floral-porcelain-blue.webp'),
        560,
    );
    await removeBlackBackgroundToAlpha(
        path.join(ARTIFACT_DIR, 'chandelier_gold_1797690923816.jpg'),
        path.join(OUT_DIR, 'chandelier-gold.webp'),
        560,
    );
    await removeBlackBackgroundToAlpha(
        path.join(ARTIFACT_DIR, 'floral_mono_roses_1797690926396.jpg'),
        path.join(OUT_DIR, 'floral-mono-roses.webp'),
        760,
    );
    await convertDirectWebp(
        path.join(ARTIFACT_DIR, 'bg_velvet_burgundy_1797690921994.jpg'),
        path.join(OUT_DIR, 'bg-velvet-burgundy.webp'),
        960,
        80,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'wedding_corner_floral_ornament_1797692613543.jpg'),
        path.join(OUT_DIR, 'floral-dusty-rose.webp'),
        560,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'wedding_botanical_corner_bl_1797692613871.jpg'),
        path.join(OUT_DIR, 'floral-botanical-sage.webp'),
        560,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'boho_corner_floral_br_1797692615631.jpg'),
        path.join(OUT_DIR, 'floral-terracotta.webp'),
        560,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'gunungan_wayang_filigree_1797692612637.jpg'),
        path.join(OUT_DIR, 'ornament-gunungan.webp'),
        520,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'blush_crimson_rose_petal_1797692628824.jpg'),
        path.join(OUT_DIR, 'petal-rose-single.webp'),
        120,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'hanging_lantern_ornament_1797694433873.jpg'),
        path.join(OUT_DIR, 'ornament-islamic-lantern.webp'),
        460,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'luxury_lace_wax_seal_corner_ornament_1797694437671.jpg'),
        path.join(OUT_DIR, 'ornament-wax-lace.webp'),
        560,
    );
    await removeOuterWhiteBackground(
        path.join(ARTIFACT_DIR, 'coastal_watercolor_bottom_border_1797694436732.jpg'),
        path.join(OUT_DIR, 'ornament-ocean-waves.webp'),
        760,
    );
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
