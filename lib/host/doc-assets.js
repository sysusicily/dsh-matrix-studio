import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const MiB = 1024 * 1024;
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const options = { limitInputPixels: 24_000_000, failOn: 'warning' };
const SHARP_CACHE_RE = /[\\/]node_modules[\\/]sharp[\\/](?:package\.json|dist[\\/]index\.[cm]?js|lib[\\/]index\.js)$/;
const SHARP_ADDON_RE = /[\\/]@img[\\/]sharp-[^\\/]+[\\/]/;
function isInsideDir(target, root) {
    const normTarget = resolve(target);
    const normRoot = resolve(root);
    return normTarget === normRoot || normTarget.startsWith(normRoot + sep);
}
/** Find a `node_modules` parent directory for an already-loaded `sharp` outside `pluginRoot`. */
export function resolveHostSharpBase(cacheKeys, pluginRoot) {
    for (const key of cacheKeys) {
        if (!SHARP_CACHE_RE.test(key))
            continue;
        if (isInsideDir(key, pluginRoot))
            continue;
        const idx = key.lastIndexOf('node_modules');
        if (idx > 0)
            return key.slice(0, idx);
    }
    for (const key of cacheKeys) {
        if (!SHARP_ADDON_RE.test(key))
            continue;
        if (isInsideDir(key, pluginRoot))
            continue;
        const pnpmIdx = key.lastIndexOf('.pnpm');
        if (pnpmIdx >= 0) {
            const pnpmDir = key.slice(0, pnpmIdx + 5);
            try {
                const entry = readdirSync(pnpmDir).find(n => n.startsWith('sharp@'));
                if (entry)
                    return join(pnpmDir, entry);
            }
            catch { /* Synthetic path or unreadable directory. */ }
            return pnpmDir;
        }
        const idx = key.lastIndexOf('node_modules');
        if (idx > 0)
            return key.slice(0, idx);
    }
    return undefined;
}
function asSharpFn(loaded) {
    if (typeof loaded === 'function')
        return loaded;
    if (loaded && typeof loaded === 'object' && typeof loaded.default === 'function') {
        return loaded.default;
    }
    return undefined;
}
function collectHostRoots(cacheKeys, pluginRoot) {
    const seeds = [];
    if (process.argv[1])
        seeds.push(dirname(resolve(process.argv[1])));
    seeds.push(resolve(process.cwd()));
    for (const key of cacheKeys) {
        if (key.includes('@deepseek-ai') && !isInsideDir(key, pluginRoot)) {
            const idx = key.lastIndexOf('node_modules');
            if (idx > 0)
                seeds.push(key.slice(0, idx));
        }
    }
    const roots = [];
    const seen = new Set();
    for (const seed of seeds) {
        let cur = resolve(seed);
        while (true) {
            if (!seen.has(cur) && !isInsideDir(cur, pluginRoot) && existsSync(join(cur, 'node_modules'))) {
                seen.add(cur);
                roots.push(cur);
            }
            const parent = dirname(cur);
            if (parent === cur)
                break;
            cur = parent;
        }
    }
    return roots;
}
let cachedSharp;
/**
 * Load a single `sharp` instance per process, preferring the host's already-loaded
 * or installed `sharp` so macOS never loads two conflicting `libvips-cpp` dylibs
 * (which causes `GNotificationCenterDelegate` duplication and hangs).
 */
async function loadSharp() {
    if (cachedSharp)
        return cachedSharp;
    cachedSharp = (async () => {
        const req = createRequire(import.meta.url);
        const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
        const cacheKeys = Object.keys(req.cache);
        // 1. Reuse already-loaded host `sharp` from require.cache.
        const cachedBase = resolveHostSharpBase(cacheKeys, pluginRoot);
        if (cachedBase) {
            try {
                const fn = asSharpFn(createRequire(join(cachedBase, '_sharp_probe.cjs'))('sharp'));
                if (fn)
                    return fn;
            }
            catch { /* Fall through to disk probe. */ }
        }
        // 2. Prefer host `sharp` on disk (handles load order before host loads sharp).
        for (const hostRoot of collectHostRoots(cacheKeys, pluginRoot)) {
            try {
                const fn = asSharpFn(createRequire(join(hostRoot, '_sharp_probe.cjs'))('sharp'));
                if (fn)
                    return fn;
            }
            catch { /* Not hoisted; check pnpm virtual store. */ }
            const pnpmDir = join(hostRoot, 'node_modules', '.pnpm');
            if (existsSync(pnpmDir)) {
                try {
                    for (const entry of readdirSync(pnpmDir)) {
                        if (!entry.startsWith('sharp@'))
                            continue;
                        try {
                            const fn = asSharpFn(createRequire(join(pnpmDir, entry, '_sharp_probe.cjs'))('sharp'));
                            if (fn)
                                return fn;
                        }
                        catch { /* Try next pnpm entry. */ }
                    }
                }
                catch { /* Ignore unreadable directory. */ }
            }
        }
        // 3. Never dlopen a second conflicting libvips-cpp dylib if a foreign native addon is already loaded.
        if (cacheKeys.some(k => SHARP_ADDON_RE.test(k) && !isInsideDir(k, pluginRoot))) {
            throw new Error('sharp-host-conflict');
        }
        // 4. Fallback to plugin-local `sharp` (standalone tests or hosts without sharp).
        const { default: sharp } = await import('sharp');
        return sharp;
    })();
    return cachedSharp;
}
/** Pure-JS RIFF/WebP header dimension parser to avoid unnecessary native `sharp` calls in `read()`. */
export function readWebpDimensions(buf) {
    if (buf.length < 30)
        return undefined;
    if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP')
        return undefined;
    const chunk = buf.toString('ascii', 12, 16);
    let width = 0;
    let height = 0;
    if (chunk === 'VP8 ') {
        if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a)
            return undefined;
        width = buf.readUInt16LE(26) & 0x3fff;
        height = buf.readUInt16LE(28) & 0x3fff;
    }
    else if (chunk === 'VP8L') {
        if (buf[20] !== 0x2f)
            return undefined;
        const b0 = buf[21];
        const b1 = buf[22];
        const b2 = buf[23];
        const b3 = buf[24];
        width = (b0 | ((b1 & 0x3f) << 8)) + 1;
        height = ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10)) + 1;
    }
    else if (chunk === 'VP8X') {
        width = buf.readUIntLE(24, 3) + 1;
        height = buf.readUIntLE(27, 3) + 1;
    }
    else {
        return undefined;
    }
    return width > 0 && height > 0 ? { width, height } : undefined;
}
// Load the native codec only for documents with images. No file name, client
// MIME header, or EXIF data survives import.
export class DocAssets {
    dir;
    constructor(documentDir) {
        this.dir = join(documentDir, 'assets');
    }
    path(id) {
        if (!/^[a-f0-9]{64}$/.test(id))
            throw new Error('invalid');
        return join(this.dir, `${id}.webp`);
    }
    async bytes(id) {
        const data = await readFile(this.path(id));
        if (digest(data) !== id)
            throw new Error('invalid');
        return data;
    }
    async put(data) {
        const id = digest(data);
        await mkdir(this.dir, { recursive: true });
        const files = (await readdir(this.dir)).filter(name => name.endsWith('.webp'));
        if (files.includes(`${id}.webp`))
            return this.read(id);
        let size = data.length;
        for (const name of files)
            size += (await stat(join(this.dir, name))).size;
        if (size > 32 * MiB || data.length > 8 * MiB)
            throw new Error('too-large');
        const temp = join(this.dir, `${randomUUID()}.tmp`);
        try {
            await writeFile(temp, data, { flag: 'wx', flush: true, mode: 0o600 });
            await rename(temp, this.path(id));
        }
        finally {
            await rm(temp, { force: true });
        }
        return this.read(id);
    }
    async import(dataUrl) {
        if (typeof dataUrl !== 'string')
            throw new Error('invalid');
        if (dataUrl.length > 4 * Math.ceil(8 * MiB / 3) + 32)
            throw new Error('too-large');
        const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
        if (!match)
            throw new Error('invalid');
        const bytes = Buffer.from(match[2], 'base64');
        if (bytes.length > 8 * MiB)
            throw new Error('too-large');
        const sharp = await loadSharp();
        const image = sharp(bytes, options);
        const meta = await image.metadata().catch(() => { throw new Error('invalid'); });
        if (meta.format !== match[1] || (meta.pages ?? 1) !== 1)
            throw new Error('invalid');
        const data = await image.rotate().webp({ quality: 92 }).toBuffer();
        return this.put(data);
    }
    /** Import a local image file (e.g. generated by an image tool) after validating magic bytes and size. */
    async importFile(filePath) {
        if (typeof filePath !== 'string' || !filePath.trim() || !isAbsolute(filePath))
            throw new Error('invalid');
        const ext = extname(filePath).toLowerCase();
        if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext))
            throw new Error('invalid');
        const info = await stat(filePath).catch(() => { throw new Error('missing'); });
        if (!info.isFile() || info.size <= 0 || info.size > 8 * MiB)
            throw new Error(info.size > 8 * MiB ? 'too-large' : 'invalid');
        const bytes = await readFile(filePath);
        if (bytes.length > 8 * MiB)
            throw new Error('too-large');
        const sharp = await loadSharp();
        const image = sharp(bytes, options);
        const meta = await image.metadata().catch(() => { throw new Error('invalid'); });
        if (!meta.format || !['png', 'jpeg', 'webp'].includes(meta.format) || (meta.pages ?? 1) !== 1) {
            throw new Error('invalid');
        }
        const data = await image.rotate().webp({ quality: 92 }).toBuffer();
        return this.put(data);
    }
    async read(assetId) {
        const raw = await this.bytes(assetId);
        const parsed = readWebpDimensions(raw);
        if (parsed) {
            return { assetId, sha256: assetId, width: parsed.width, height: parsed.height, mime: 'image/webp', alt: '' };
        }
        const sharp = await loadSharp();
        const { width, height } = await sharp(raw, options).metadata();
        return { assetId, sha256: assetId, width, height, mime: 'image/webp', alt: '' };
    }
    async url(assetId, thumbnail = false) {
        const data = await this.bytes(assetId);
        const fallbackUrl = `data:image/webp;base64,${data.toString('base64')}`;
        if (!thumbnail)
            return fallbackUrl;
        const dims = readWebpDimensions(data);
        if (dims && dims.width <= 2048 && dims.height <= 2048)
            return fallbackUrl;
        try {
            const sharp = await loadSharp();
            const preview = await sharp(data, options)
                .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }).webp().toBuffer();
            return `data:image/webp;base64,${preview.toString('base64')}`;
        }
        catch {
            return fallbackUrl;
        }
    }
    async copyTo(assetId, target) {
        await target.put(await this.bytes(assetId));
    }
}
//# sourceMappingURL=doc-assets.js.map