/** Wire the WeChat adapter to this profile's secret file, draft defaults, and work store. */
import { readFile } from 'node:fs/promises';
import { isAbsolute } from 'node:path';
import { createWxAdapter } from '../modules/media/channels/wx/adapter.js';
import { clearWxMpCredentials, readWxMpCredentials, writeWxMpCredentials } from './secrets.js';
import { listWorks, readWork, saveWork } from './store.js';
import { readBoardCache, writeBoardCache } from './wx-files.js';
import { versionsDirectory } from './profile.js';
import { readStyleCertificate } from './style-certificates.js';
import { DEFAULT_ARTICLE_THEME } from '../shared/article.js';
import { themeForCertificate } from '../shared/style-certificate.js';
import { listVersions } from './versions.js';
import { accountDirectoryFor } from './wx-directory.js';
import { computeCoverCropsFromBytes, generateArticleCoverPng, readWxAssetBytes, resolveTietuUploadImages, } from './tietu-render.js';
/** Bytes of one image the official draft box accepts. */
const INLINE_IMAGE_MAX_BYTES = 2_000_000;
/** The mime type WeChat accepts for one extension, or undefined for anything else. */
function imageMimeOf(path) {
    const ext = /\.([A-Za-z0-9]+)$/.exec(path.trim())?.[1]?.toLowerCase();
    if (ext === 'png')
        return 'image/png';
    if (ext === 'jpg' || ext === 'jpeg')
        return 'image/jpeg';
    return undefined;
}
/**
 * Read the bytes behind every image block, so the adapter can upload them and
 * replace the reference with WeChat's URL.
 *
 * A block with no `ref` and a block whose file is unreadable are simply left
 * out; the adapter refuses the write rather than posting a draft with a hole,
 * and `uploadInlineImages` reports which block is missing.
 */
async function readInlineImages(work) {
    const out = [];
    for (const block of work.blocks) {
        if (block.kind !== 'image')
            continue;
        const image = await readInlineImage(block);
        if (image !== undefined)
            out.push(image);
    }
    return out;
}
async function readInlineImage(block) {
    const ref = block.ref?.trim() ?? '';
    if (ref.length === 0 || !isAbsolute(ref))
        return undefined;
    const mime = imageMimeOf(ref);
    if (mime === undefined)
        return undefined;
    let bytes;
    try {
        bytes = new Uint8Array(await readFile(ref));
    }
    catch {
        return undefined;
    }
    if (bytes.length === 0 || bytes.length > INLINE_IMAGE_MAX_BYTES)
        return undefined;
    const filename = (ref.split(/[\\/]/).pop() ?? 'image').replace(/[^\w.-]+/g, '').slice(0, 80) || 'image';
    return { blockId: block.id, filename, mime, bytes };
}
export function wxAdapterFor(profileDir, store) {
    return createWxAdapter({
        ...(profileDir === undefined ? {} : {
            accounts: accountDirectoryFor(profileDir, store.worksDir),
            mpVault: {
                read: () => readWxMpCredentials(profileDir),
                write: credentials => writeWxMpCredentials(profileDir, credentials),
                clear: () => clearWxMpCredentials(profileDir),
            },
            cache: {
                read: () => readBoardCache(profileDir),
                write: value => writeBoardCache(profileDir, value),
            },
            /**
             * The confirmation gate compares the version the user saw with the newest
             * snapshot on disk, so a write cannot silently send a later body. The work
             * is passed in because the adapter already read it.
             */
            currentVersion: async (work) => {
                const versions = await listVersions(versionsDirectory(profileDir), work.id);
                return versions[0]?.n ?? 0;
            },
            /** Image blocks point at a host file; the adapter uploads it before the draft call. */
            inlineImages: readInlineImages,
            ...(store.worksDir === undefined ? {} : {
                tietuImages: async (work) => {
                    const items = await resolveTietuUploadImages(store.worksDir, work);
                    return items.map(item => ({
                        cardId: item.cardId,
                        filename: item.asset.filename,
                        mime: item.asset.mime,
                        bytes: item.asset.bytes,
                        sha256: item.asset.sha256,
                    }));
                },
                savedCover: async (work) => {
                    const worksDir = store.worksDir;
                    const path = work.coverCrop?.assetPath;
                    if (path) {
                        const loaded = await readWxAssetBytes(worksDir, work.id, path);
                        if (loaded) {
                            const crops = work.coverCrop?.ratio235 && work.coverCrop?.ratio11
                                ? { ratio235: work.coverCrop.ratio235, ratio11: work.coverCrop.ratio11 }
                                : await computeCoverCropsFromBytes(loaded.bytes);
                            return {
                                ...loaded,
                                assetPath: path,
                                dataUrl: `data:${loaded.mime};base64,${Buffer.from(loaded.bytes).toString('base64')}`,
                                ...crops,
                            };
                        }
                    }
                    // For V2 HTML articles without a cover yet, auto-generate a standalone 1175×500 cover PNG
                    // with exact 2.35:1 (横图) and 1:1 (方图) crops so draft box sync always fills cover + crops.
                    if (typeof work.articleHtml === 'string' && work.articleHtml.trim().length > 0) {
                        return generateArticleCoverPng(worksDir, work.id, {
                            title: work.title,
                            ...(work.articleThemeId ? { templateId: work.articleThemeId } : {}),
                        });
                    }
                    return undefined;
                },
                resolveHtmlImage: async (work, src) => {
                    const asset = await readWxAssetBytes(store.worksDir, work.id, src);
                    if (!asset || asset.bytes.length > INLINE_IMAGE_MAX_BYTES)
                        return undefined;
                    return { filename: asset.filename, mime: asset.mime, bytes: asset.bytes };
                },
            }),
            styleForAccount: async (accountId) => {
                if (profileDir === undefined || accountId === undefined) {
                    return { theme: DEFAULT_ARTICLE_THEME, linksKept: true };
                }
                const certificate = await readStyleCertificate(profileDir, accountId);
                const applied = themeForCertificate(DEFAULT_ARTICLE_THEME, certificate);
                return { theme: applied.theme, linksKept: applied.linksKept };
            },
        }),
        ...(store.worksDir === undefined ? {} : {
            works: {
                read: id => readWork(store.worksDir, id),
                save: work => saveWork(store.worksDir, work),
                list: async () => (await listWorks(store.worksDir)).works,
            },
        }),
    });
}
//# sourceMappingURL=wx.js.map