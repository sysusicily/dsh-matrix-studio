/**
 * Host-side PNG renderer & asset store for WeChat Tietu (image-post) cards.
 * Uses `sharp` to render 1080×1440 (3:4) SVG card templates into crisp PNGs
 * and manages imported local JPG/PNG images under `works/<workId>/assets/`.
 */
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
/** Save a cover image into the work's assets folder for reuse across preview and draft pushes. */
export declare function saveWxCoverAsset(worksDir: string, workId: string, filename: string, mime: 'image/png' | 'image/jpeg', bytes: Uint8Array): Promise<{
    assetPath: string;
    sha256: string;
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