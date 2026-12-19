require('dotenv/config');
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || '2';
process.env.VIPS_CONCURRENCY = process.env.VIPS_CONCURRENCY || '1';
const http = require('http');
const fs = require('fs');
const path = require('path');
const next = require('next');

const port = parseInt(process.env.PORT || '3000', 10);
const hostname = process.env.HOSTNAME || '0.0.0.0';
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.mp3': 'audio/mpeg',
    '.m4a': 'audio/mp4',
    '.ogg': 'audio/ogg',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.ico': 'image/x-icon',
};

const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');

app.prepare().then(() => {
    http.createServer((req, res) => {
        const reqPath = (req.url || '/').split('?')[0];
        if (reqPath.startsWith('/uploads/')) {
            const rel = decodeURIComponent(reqPath.slice('/uploads/'.length));
            const target = path.resolve(uploadsRoot, rel);
            if (target.startsWith(uploadsRoot) && fs.existsSync(target) && fs.statSync(target).isFile()) {
                const ext = path.extname(target).toLowerCase();
                res.writeHead(200, {
                    'Content-Type': mimeTypes[ext] || 'application/octet-stream',
                    'Cache-Control': 'public, max-age=31536000, immutable',
                });
                fs.createReadStream(target).pipe(res);
                return;
            }
        }
        handle(req, res);
    }).listen(port, hostname, () => {
        console.log(`Cerita Hari Ini running on http://${hostname}:${port}`);
    });
});
