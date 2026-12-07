import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MIME_TYPES = {
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
};

function copyDirRecursive(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDirRecursive(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

/**
 * Keeps `/data`, `/assets`, and `/list_icon.png` at repo root for NDL PR compatibility
 * while serving them in Vite dev/preview and copying them into `dist` on build.
 */
function ndlStaticDataPlugin() {
    const rootFiles = ['list_icon.png'];
    const rootDirs = ['data'];

    const createMiddleware = () => (req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0];
        let decodedPath;
        try {
            decodedPath = decodeURIComponent(rawUrl);
        } catch {
            return next();
        }

        const relPath = decodedPath.replace(/^\/+/, '');
        const isAllowed =
            rootFiles.includes(relPath) ||
            rootDirs.some((dir) => relPath.startsWith(`${dir}/`));

        if (!isAllowed) return next();

        const fullPath = path.resolve(__dirname, relPath);
        if (!fullPath.startsWith(__dirname) || !fs.existsSync(fullPath)) {
            return next();
        }
        if (fs.statSync(fullPath).isDirectory()) return next();

        const ext = path.extname(fullPath).toLowerCase();
        if (MIME_TYPES[ext]) {
            res.setHeader('Content-Type', MIME_TYPES[ext]);
        }
        fs.createReadStream(fullPath).pipe(res);
    };

    return {
        name: 'ndl-static-data',
        configureServer(server) {
            server.middlewares.use(createMiddleware());
        },
        configurePreviewServer(server) {
            server.middlewares.use(createMiddleware());
        },
        closeBundle() {
            const distDir = path.resolve(__dirname, 'dist');
            if (!fs.existsSync(distDir)) return;
            for (const dir of rootDirs) {
                copyDirRecursive(
                    path.resolve(__dirname, dir),
                    path.join(distDir, dir),
                );
            }
            for (const file of rootFiles) {
                const src = path.resolve(__dirname, file);
                if (fs.existsSync(src)) {
                    fs.copyFileSync(src, path.join(distDir, file));
                }
            }
        },
    };
}

export default defineConfig({
    plugins: [vue(), ndlStaticDataPlugin()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});
