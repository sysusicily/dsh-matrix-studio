/**
 * Host-side PNG renderer & asset store for WeChat Tietu (image-post) cards.
 * Uses `sharp` to render 1080×1440 (3:4) SVG card templates into crisp PNGs
 * and manages imported local JPG/PNG images under `works/<workId>/assets/`.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, isAbsolute, join } from 'node:path';
import { loadSharp } from './doc-assets.js';
import { renderTietuCardSvg, TIETU_LIMITS } from '../shared/tietu.js';
import { assertWorkId } from '../shared/work.js';
export function sha256Hex(bytes) {
    return createHash('sha256').update(bytes).digest('hex');
}
export function wxAssetsDir(worksDir, workId) {
    return join(worksDir, assertWorkId(workId), 'assets');
}
function safeAssetName(name) {
    const clean = basename(name).replace(/[^\w.-]+/g, '_');
    return clean.length > 0 ? clean.slice(0, 80) : 'asset.png';
}
function resolveAssetPath(worksDir, workId, assetPath) {
    if (isAbsolute(assetPath))
        return assetPath;
    return join(wxAssetsDir(worksDir, workId), safeAssetName(assetPath));
}
function mimeFromName(name) {
    const ext = /\.([A-Za-z0-9]+)$/.exec(name.trim())?.[1]?.toLowerCase();
    if (ext === 'png')
        return 'image/png';
    if (ext === 'jpg' || ext === 'jpeg')
        return 'image/jpeg';
    return undefined;
}
/** Render one template TietuCard to a 1080×1440 PNG file and return its filename & sha256. */
export async function renderTemplateCardPng(worksDir, workId, card, skinId, index, total) {
    const svg = renderTietuCardSvg(card, skinId, index, total);
    const sharp = await loadSharp();
    const pngBuffer = await sharp(Buffer.from(svg, 'utf8')).png({ compressionLevel: 9 }).toBuffer();
    const bytes = new Uint8Array(pngBuffer);
    const sha256 = sha256Hex(bytes);
    const dir = wxAssetsDir(worksDir, workId);
    await mkdir(dir, { recursive: true });
    const filename = safeAssetName(`card-${card.id}.png`);
    await writeFile(join(dir, filename), bytes);
    return { assetPath: filename, sha256, bytes };
}
/** Render all (or selected) template cards in a Tietu work and return updated cards. */
export async function renderWorkTietuCards(worksDir, work, cardIds) {
    const spec = work.tietu;
    if (spec === undefined)
        return [];
    const targetSet = cardIds && cardIds.length > 0 ? new Set(cardIds) : undefined;
    const total = spec.cards.length;
    const nextCards = [];
    for (let i = 0; i < total; i++) {
        const card = spec.cards[i];
        const shouldRender = card.source === 'template' && (targetSet === undefined || targetSet.has(card.id) || !card.assetPath);
        if (!shouldRender) {
            nextCards.push(card);
            continue;
        }
        const rendered = await renderTemplateCardPng(worksDir, work.id, card, spec.skinId, i, total);
        nextCards.push({
            ...card,
            assetPath: rendered.assetPath,
            wxMediaHash: rendered.sha256,
        });
    }
    return nextCards;
}
/** Import a local JPG/PNG image (≤10MB) into the work's assets folder. */
export async function importTietuLocalImage(worksDir, workId, filename, mime, bytes) {
    if (mime !== 'image/png' && mime !== 'image/jpeg') {
        throw new Error('unsupported-image-mime');
    }
    if (bytes.length === 0 || bytes.length > TIETU_LIMITS.imageMaxBytes) {
        throw new Error('image-size-invalid');
    }
    const sha256 = sha256Hex(bytes);
    const ext = mime === 'image/png' ? 'png' : 'jpg';
    const base = safeAssetName(filename).replace(/\.[^.]+$/, '');
    const assetPath = safeAssetName(`upload-${base}-${sha256.slice(0, 8)}.${ext}`);
    const dir = wxAssetsDir(worksDir, workId);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, assetPath), bytes);
    return { assetPath, sha256, mime };
}
/** Save a cover image into the work's assets folder for reuse across preview and draft pushes. */
export async function saveWxCoverAsset(worksDir, workId, filename, mime, bytes) {
    if (bytes.length === 0 || bytes.length > 2_000_000) {
        throw new Error('cover-size-invalid');
    }
    const sha256 = sha256Hex(bytes);
    const ext = mime === 'image/png' ? 'png' : 'jpg';
    const assetPath = safeAssetName(`cover-${sha256.slice(0, 10)}.${ext}`);
    const dir = wxAssetsDir(worksDir, workId);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, assetPath), bytes);
    return { assetPath, sha256 };
}
/** Read raw bytes + metadata for one asset path belonging to a work. */
export async function readWxAssetBytes(worksDir, workId, assetPath) {
    const full = resolveAssetPath(worksDir, workId, assetPath);
    const mime = mimeFromName(full);
    if (mime === undefined)
        return undefined;
    try {
        const bytes = new Uint8Array(await readFile(full));
        if (bytes.length === 0)
            return undefined;
        return {
            filename: safeAssetName(full),
            mime,
            bytes,
            sha256: sha256Hex(bytes),
        };
    }
    catch {
        return undefined;
    }
}
/** Read a work asset as a `data:<mime>;base64,...` URI for shell display. */
export async function readWxAssetDataUrl(worksDir, workId, assetPath) {
    const asset = await readWxAssetBytes(worksDir, workId, assetPath);
    if (asset === undefined)
        return undefined;
    return `data:${asset.mime};base64,${Buffer.from(asset.bytes).toString('base64')}`;
}
/**
 * Resolve every card in a Tietu work into uploadable PNG/JPG bytes, rendering
 * any template cards whose PNG asset is missing or stale.
 */
export async function resolveTietuUploadImages(worksDir, work) {
    const spec = work.tietu;
    if (spec === undefined)
        return [];
    const total = spec.cards.length;
    const out = [];
    for (let i = 0; i < total; i++) {
        const card = spec.cards[i];
        if (card.source === 'template') {
            const rendered = await renderTemplateCardPng(worksDir, work.id, card, spec.skinId, i, total);
            out.push({
                cardId: card.id,
                asset: {
                    filename: rendered.assetPath,
                    mime: 'image/png',
                    bytes: rendered.bytes,
                    sha256: rendered.sha256,
                },
            });
            continue;
        }
        if (!card.assetPath)
            continue;
        const loaded = await readWxAssetBytes(worksDir, work.id, card.assetPath);
        if (loaded !== undefined) {
            out.push({ cardId: card.id, asset: loaded });
        }
    }
    return out;
}
//# sourceMappingURL=tietu-render.js.map