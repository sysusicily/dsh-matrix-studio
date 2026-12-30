/**
 * Host-side PNG renderer & asset store for WeChat Tietu (image-post) cards.
 * Uses `sharp` to render 1080×1440 (3:4) SVG card templates into crisp PNGs
 * and manages imported local JPG/PNG images under `works/<workId>/assets/`.
 */
import { type RenderArticleCoverInput } from '../shared/wx-cover.js';
import { type TietuCard, type TietuSkinId, type Work } from '../shared/work.js';
export interface WxAssetBytes {
    filename: string;
    mime: 'image/png' | 'image/jpeg';
    bytes: Uint8Array;
    sha256: string;
}
export declare function sha256Hex(bytes: Uint8Array): string;
export declare function wxAssetsDir(worksDir: string, workId: string): string;
/** Render one template TietuCard to a 1080×1440 PNG file and return its filename & sha256. */
export declare function renderTemplateCardPng(worksDir: string, workId: string, card: TietuCard, skinId: TietuSkinId, index: number, total: number): Promise<{
    assetPath: string;
    sha256: string;
    bytes: Uint8Array;
}>;
/** Render all (or selected) template cards in a Tietu work and return updated cards. */
export declare function renderWorkTietuCards(worksDir: string, work: Work, cardIds?: readonly string[]): Promise<TietuCard[]>;
/** Import a local JPG/PNG image (≤10MB) into the work's assets folder. */
export declare function importTietuLocalImage(worksDir: string, workId: string, filename: string, mime: string, bytes: Uint8Array): Promise<{
    assetPath: string;
    sha256: string;
    mime: 'image/png' | 'image/jpeg';
}>;
/** Read image dimensions via `sharp` and compute WeChat `pic_crop_235_1` & `pic_crop_1_1`. */
export declare function computeCoverCropsFromBytes(bytes: Uint8Array): Promise<{
    ratio235: string;
    ratio11: string;
}>;
export interface GeneratedCoverAsset {
    assetPath: string;
    filename: string;
    mime: 'image/png';
    sha256: string;
    bytes: Uint8Array;
    dataUrl: string;
    ratio235: string;
    ratio11: string;
}
/**
 * Generate a stacked `900×1283` dual-aspect PNG article cover image:
 *   Top `900×383` (2.35:1) + Bottom `900×900` (1:1)
 * matching the `wechat-mp-writer` skill specification (`compose_cover.py`).
 */
export declare function generateArticleCoverPng(worksDir: string, workId: string, input: RenderArticleCoverInput): Promise<GeneratedCoverAsset>;
/**
 * Stitch two local image files (a 2.35:1 landscape image and a 1:1 square image)
 * into a single `900×1283` stacked PNG cover (`上 900×383 + 下 900×900`),
 * matching `skills/wechat-mp-writer/scripts/compose_cover.py --wide ... --square ...`.
 */
export declare function stitchDualCoverPng(worksDir: string, workId: string, wideImagePath: string, squareImagePath: string): Promise<GeneratedCoverAsset>;
/**
 * Import a finished local cover image file (e.g. a `900×1283` dual-composite PNG
 * created by `compose_cover.py` or an AI image generator) into the work's assets folder.
 */
export declare function importCoverFileAsset(worksDir: string, workId: string, filePath: string): Promise<GeneratedCoverAsset>;
/** Save a cover image into the work's assets folder for reuse across preview and draft pushes. */
export declare function saveWxCoverAsset(worksDir: string, workId: string, filename: string, mime: 'image/png' | 'image/jpeg', bytes: Uint8Array): Promise<{
    assetPath: string;
    sha256: string;
    ratio235: string;
    ratio11: string;
}>;
/** Read raw bytes + metadata for one asset path belonging to a work. */
export declare function readWxAssetBytes(worksDir: string, workId: string, assetPath: string): Promise<WxAssetBytes | undefined>;
/** Read a work asset as a `data:<mime>;base64,...` URI for shell display. */
export declare function readWxAssetDataUrl(worksDir: string, workId: string, assetPath: string): Promise<string | undefined>;
/**
 * Resolve every card in a Tietu work into uploadable PNG/JPG bytes, rendering
 * any template cards whose PNG asset is missing or stale.
 */
export declare function resolveTietuUploadImages(worksDir: string, work: Work): Promise<Array<{
    cardId: string;
    asset: WxAssetBytes;
}>>;
//# sourceMappingURL=tietu-render.d.ts.map