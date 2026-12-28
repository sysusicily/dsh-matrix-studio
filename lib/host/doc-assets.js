import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readdirSync, realpathSync } from 'node:fs';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const MiB = 1024 * 1024;
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const options = { limitInputPixels: 24_000_000, failOn: 'warning' };
const MAX_DIR_CACHES = 64;
const dirCaches = new Map();
function getDirCache(dir) {
    let cache = dirCaches.get(dir);
    if (cache)
        return cache;
    if (dirCaches.size >= MAX_DIR_CACHES) {
        const oldest = dirCaches.keys().next().value;
        if (oldest !== undefined)
            dirCaches.delete(oldest);
    }
    cache = { rawHashToAssetId: new Map(), metaById: new Map(), rawIndexLoaded: false };
    dirCaches.set(dir, cache);
    return cache;
}
function expectedFormatFromMime(mime) {
    if (!mime)
        return undefined;
    const lower = mime.toLowerCase().trim();
    if (lower === 'image/png')
        return 'png';
    if (lower === 'image/jpeg' || lower === 'image/jpg')
        return 'jpeg';
    if (lower === 'image/webp')
        return 'webp';
    return undefined;
}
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
    if (process.argv[1]) {
        const argvPath = resolve(process.argv[1]);
        seeds.push(dirname(argvPath));
        try {
            const realArgvPath = realpathSync(argvPath);
            if (realArgvPath !== argvPath)
                seeds.push(dirname(realArgvPath));
        }
        catch { /* Ignore unresolvable argv[1]. */ }
    }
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
export async function loadSharp() {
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
    rawIndexPath() {
        return join(this.dir, '.raw-index.json');
    }
    thumbPath(id) {
        if (!/^[a-f0-9]{64}$/.test(id))
            throw new Error('invalid');
        return join(this.dir, 'thumbs', `${id}.webp`);
    }
    async ensureRawIndex(cache) {
        if (cache.rawIndexLoaded)
            return;
        cache.rawIndexLoaded = true;
        try {
            const raw = await readFile(this.rawIndexPath(), 'utf8');
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                for (const [k, v] of Object.entries(parsed)) {
                    if (/^[a-f0-9]{64}$/.test(k) && typeof v === 'string' && /^[a-f0-9]{64}$/.test(v)) {
                        cache.rawHashToAssetId.set(k, v);
                    }
                }
            }
        }
        catch {
            /* Missing or unreadable index is non-fatal; rebuilt lazily on import. */
        }
    }
    async persistRawIndex(cache) {
        try {
            await mkdir(this.dir, { recursive: true });
            const obj = {};
            for (const [k, v] of cache.rawHashToAssetId)
                obj[k] = v;
            const temp = join(this.dir, `.raw-index-${randomUUID()}.tmp`);
            try {
                await writeFile(temp, JSON.stringify(obj), { flag: 'wx', mode: 0o600 });
                await rename(temp, this.rawIndexPath());
            }
            finally {
                await rm(temp, { force: true });
            }
        }
        catch {
            /* Index persistence is best-effort; in-memory cache remains authoritative. */
        }
    }
    async assetMetaFromBuffer(id, data) {
        const parsed = readWebpDimensions(data);
        if (parsed) {
            return { assetId: id, sha256: id, width: parsed.width, height: parsed.height, mime: 'image/webp', alt: '' };
        }
        const sharp = await loadSharp();
        const { width, height } = await sharp(data, options).metadata();
        return { assetId: id, sha256: id, width, height, mime: 'image/webp', alt: '' };
    }
    async put(data) {
        const id = digest(data);
        const cache = getDirCache(this.dir);
        const targetPath = this.path(id);
        if (existsSync(targetPath)) {
            const cached = cache.metaById.get(id);
            if (cached)
                return cached;
            const meta = await this.assetMetaFromBuffer(id, data);
            cache.metaById.set(id, meta);
            return meta;
        }
        await mkdir(this.dir, { recursive: true });
        const files = (await readdir(this.dir)).filter(name => name.endsWith('.webp'));
        if (files.includes(`${id}.webp`)) {
            const meta = await this.assetMetaFromBuffer(id, data);
            cache.metaById.set(id, meta);
            return meta;
        }
        let size = data.length;
        for (const name of files)
            size += (await stat(join(this.dir, name))).size;
        if (size > 32 * MiB || data.length > 8 * MiB)
            throw new Error('too-large');
        const temp = join(this.dir, `${randomUUID()}.tmp`);
        try {
            await writeFile(temp, data, { flag: 'wx', flush: true, mode: 0o600 });
            await rename(temp, targetPath);
        }
        finally {
            await rm(temp, { force: true });
        }
        const meta = await this.assetMetaFromBuffer(id, data);
        cache.metaById.set(id, meta);
        return meta;
    }
    /**
     * Import raw image bytes directly without base64 encode/decode round-trips.
     * Deduplicates by original byte SHA-256 so unchanged embedded images in
     * PPTX/DOCX edits skip `sharp` WebP re-encoding completely.
     */
    async importBytes(bytes, mime) {
        if (!(bytes instanceof Uint8Array) || bytes.length === 0)
            throw new Error('invalid');
        if (bytes.length > 8 * MiB)
            throw new Error('too-large');
        const expected = mime !== undefined ? expectedFormatFromMime(mime) : undefined;
        if (mime !== undefined && !expected)
            throw new Error('invalid');
        const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const rawHash = digest(buf);
        const cache = getDirCache(this.dir);
        await this.ensureRawIndex(cache);
        const existingId = cache.rawHashToAssetId.get(rawHash);
        if (existingId && existsSync(this.path(existingId))) {
            const cachedMeta = cache.metaById.get(existingId);
            if (cachedMeta)
                return cachedMeta;
            const loaded = await this.read(existingId);
            cache.metaById.set(existingId, loaded);
            return loaded;
        }
        const sharp = await loadSharp();
        const image = sharp(buf, options);
        const meta = await image.metadata().catch(() => { throw new Error('invalid'); });
        if (expected) {
            if (meta.format !== expected || (meta.pages ?? 1) !== 1)
                throw new Error('invalid');
        }
        else if (!meta.format || !['png', 'jpeg', 'webp'].includes(meta.format) || (meta.pages ?? 1) !== 1) {
            throw new Error('invalid');
        }
        const data = await image.rotate().webp({ quality: 92 }).toBuffer();
        const asset = await this.put(data);
        if (cache.rawHashToAssetId.get(rawHash) !== asset.assetId) {
            cache.rawHashToAssetId.set(rawHash, asset.assetId);
            await this.persistRawIndex(cache);
        }
        return asset;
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
        return this.importBytes(bytes, `image/${match[1]}`);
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
        return this.importBytes(bytes);
    }
    async read(assetId) {
        const raw = await this.bytes(assetId);
        const meta = await this.assetMetaFromBuffer(assetId, raw);
        getDirCache(this.dir).metaById.set(assetId, meta);
        return meta;
    }
    async url(assetId, thumbnail = false) {
        const data = await this.bytes(assetId);
        const fallbackUrl = `data:image/webp;base64,${data.toString('base64')}`;
        if (!thumbnail)
            return fallbackUrl;
        const dims = readWebpDimensions(data);
        if (dims && dims.width <= 2048 && dims.height <= 2048)
            return fallbackUrl;
        const thumbFile = this.thumbPath(assetId);
        if (existsSync(thumbFile)) {
            try {
                const cached = await readFile(thumbFile);
                if (cached.length > 0)
                    return `data:image/webp;base64,${cached.toString('base64')}`;
            }
            catch { /* Fall through and regenerate thumbnail. */ }
        }
        try {
            const sharp = await loadSharp();
            const preview = await sharp(data, options)
                .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }).webp().toBuffer();
            try {
                const thumbsDir = dirname(thumbFile);
                await mkdir(thumbsDir, { recursive: true });
                const temp = join(thumbsDir, `${randomUUID()}.tmp`);
                try {
                    await writeFile(temp, preview, { flag: 'wx', mode: 0o600 });
                    await rename(temp, thumbFile);
                }
                finally {
                    await rm(temp, { force: true });
                }
            }
            catch { /* Thumbnail cache write is best-effort. */ }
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