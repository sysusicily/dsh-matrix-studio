/**
 * Standalone WeChat Official Account article cover image generator & crop calculator,
 * aligned with the `wechat-mp-writer` dual-composite cover specification:
 *   Top    `900 × 383` (exact 2.35:1 — message list / Top Stories / account profile)
 *   Bottom `900 × 900` (exact 1:1   — forward share card)
 *   Total  `900 × 1283` stacked PNG so both WeChat cover zones crop cleanly from one image.
 *
 * Pure module: no filesystem, no network.
 */
/** Stacked dual-aspect composite cover dimensions (matches `compose_cover.py`). */
export declare const WX_COVER_WIDE_WIDTH = 900;
export declare const WX_COVER_WIDE_HEIGHT = 383;
export declare const WX_COVER_SQUARE_SIZE = 900;
export declare const WX_COVER_WIDTH = 900;
export declare const WX_COVER_HEIGHT: number;
/** User-facing digest editor cap (WeChat draft API safely trims to 120 chars on send). */
export declare const WX_DIGEST_EDITOR_MAX = 200;
/** Safe WeChat draft/add & draft/update API digest cap (avoids errcode 45004). */
export declare const WX_DIGEST_API_MAX = 120;
export interface WechatCoverCrops {
    /** Normalized `X1_Y1_X2_Y2` crop coordinates for 2.35:1 headline banner. */
    picCrop235_1: string;
    /** Normalized `X1_Y1_X2_Y2` crop coordinates for 1:1 square share card. */
    picCrop1_1: string;
}
/** Whether `(width, height)` matches the stacked `上 2.35:1 + 下 1:1` composite cover geometry (`900×1283`). */
export declare function isStackedCoverDimensions(width: number, height: number): boolean;
/** Whether stored crop metadata corresponds to a stacked dual-composite cover (top 2.35:1 + bottom 1:1). */
export declare function isStackedDualCover(crop?: {
    ratio235?: string;
    ratio11?: string;
}): boolean;
/**
 * Compute WeChat Official Account `pic_crop_235_1` (横图) and `pic_crop_1_1` (方图)
 * normalized coordinates (`X1_Y1_X2_Y2`, max 6 decimal places) for any image size.
 *
 * For stacked dual-composite covers (`900×1283`: top 2.35:1 + bottom 1:1), maps
 * `pic_crop_235_1` to the top band (`0_0_1_0.298519`) and `pic_crop_1_1` to the
 * bottom square (`0_0.298519_1_1`).
 */
export declare function computeCoverCrops(width: number, height: number): WechatCoverCrops;
export interface RenderArticleCoverInput {
    title: string;
    subtitle?: string;
    author?: string;
    templateId?: string;
}
/**
 * Generate a stacked `900 × 1283` dual-aspect SVG cover image aligned with
 * `skills/wechat-mp-writer/scripts/compose_cover.py`:
 *   - Top    `900 × 383` (exact 2.35:1): message list / Top Stories / account profile banner
 *   - Bottom `900 × 900` (exact 1:1):   forward share card
 * Both zones are clipped cleanly and designed independently for their aspect ratio.
 */
export declare function renderArticleCoverSvg(input: RenderArticleCoverInput): string;
/**
 * Automatically generate a clean, readable summary (digest) from an article's HTML body.
 * Prefers ending on a complete sentence boundary within `maxChars` (default 115, strictly <= 120 and <= 200).
 */
export declare function generateArticleDigest(title: string, html: string, maxChars?: number): string;
//# sourceMappingURL=wx-cover.d.ts.map