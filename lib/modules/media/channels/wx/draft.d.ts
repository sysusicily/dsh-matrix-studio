/**
 * Draft write uploads the user's cover, then adds one draft.
 * No cover means no request. The draft id is the only value kept on the work.
 *
 * The body comes from the shared serializer, so the draft box and the phone
 * preview cannot disagree. Inline images are uploaded first: a draft with a
 * missing image is never sent.
 */
import { type ArticleTheme, type ArticleWarning } from '../../../../shared/article.js';
import { type Block, type TietuSpec, type Work } from '../../../../shared/work.js';
import { type WxHttp } from './http.js';
import { type ProbeCode } from './probe.js';
import { type WxDraftSettings } from './settings.js';
export interface CoverBytes {
    filename: string;
    mime: string;
    bytes: Uint8Array;
}
export interface DraftFields {
    title: string;
    digest: string;
    content: string;
    warnings: ArticleWarning[];
}
export interface DraftOptions {
    author: string;
    contentSourceUrl: string;
    openComment: boolean;
    fansOnlyComment: boolean;
    /** A summary typed at the gate. Overrides the serializer's digest when present. */
    digest?: string;
    /** Normalized `X1_Y1_X2_Y2` crop string for 2.35:1 headline banner. */
    picCrop235_1?: string;
    /** Normalized `X1_Y1_X2_Y2` crop string for 1:1 square share card. */
    picCrop1_1?: string;
}
export interface InlineImage {
    /** The block id this image belongs to. */
    blockId: string;
    filename: string;
    mime: string;
    bytes: Uint8Array;
}
export type DraftFailure = {
    ok: false;
    code: ProbeCode | 'cover' | 'empty' | 'image' | 'title-long' | 'digest-long' | 'author-long' | 'draft-missing' | 'tietu-invalid';
    detail?: string;
};
/**
 * The body a draft write would send, with no image URLs resolved.
 * Supports both canonical `work.articleHtml` (V2) and legacy `work.blocks`.
 */
export declare function articleFields(work: Work, digestOverride?: string, presentation?: {
    theme?: ArticleTheme;
    linksKept?: boolean;
}): DraftFields | undefined;
/**
 * Resolve inline image blocks to the URLs WeChat returned for them.
 * A block without a resolved URL is left out of the body; the caller refuses
 * the write rather than sending a draft with a hole in it.
 */
export declare function withImageUrls(blocks: readonly Block[], urls: ReadonlyMap<string, string>): Block[];
/** Keep a WeChat-hosted image address on the block for a later read-back. */
export declare function withHostedImageRefs(work: Work, urls: ReadonlyMap<string, string>): Work;
/** Blocks whose image has no uploaded URL yet. */
export declare function unresolvedImages(blocks: readonly Block[], urls: ReadonlyMap<string, string>): Block[];
/**
 * The article override wins, then a source block on the work, then the channel default.
 * A value that is not an http(s) URL is skipped.
 */
export declare function resolveSourceUrl(work: Work, override: string, settings: WxDraftSettings): string;
/** Remember the URL typed for this article. An empty URL leaves the blocks alone. */
export declare function withSourceUrl(work: Work, url: string): Work;
export declare function coverFromPayload(value: unknown): CoverBytes | undefined;
export declare function uploadCover(http: WxHttp, accessToken: string, cover: CoverBytes): Promise<{
    ok: true;
    mediaId: string;
    url?: string;
} | DraftFailure>;
export declare function addDraft(http: WxHttp, accessToken: string, fields: DraftFields, thumbMediaId: string, options: DraftOptions): Promise<{
    ok: true;
    draftId: string;
} | DraftFailure>;
/** Update an existing WeChat article draft (`index: 0`) in place via `draft/update`. */
export declare function updateDraft(http: WxHttp, accessToken: string, draftId: string, fields: DraftFields, thumbMediaId: string, options: DraftOptions): Promise<{
    ok: true;
    draftId: string;
} | DraftFailure>;
/** Create a new WeChat image-post (`article_type: "newspic"`) draft. */
export declare function addNewspicDraft(http: WxHttp, accessToken: string, spec: TietuSpec, imageMediaIds: readonly string[], options: {
    openComment: boolean;
    fansOnlyComment: boolean;
}): Promise<{
    ok: true;
    draftId: string;
} | DraftFailure>;
/** Update an existing WeChat image-post (`article_type: "newspic"`) draft in place via `draft/update`. */
export declare function updateNewspicDraft(http: WxHttp, accessToken: string, draftId: string, spec: TietuSpec, imageMediaIds: readonly string[], options: {
    openComment: boolean;
    fansOnlyComment: boolean;
}): Promise<{
    ok: true;
    draftId: string;
} | DraftFailure>;
/** Read the HTML WeChat stored for a draft. The id is the media id from add. */
export declare function readDraft(http: WxHttp, accessToken: string, draftId: string): Promise<{
    ok: true;
    content: string;
} | DraftFailure>;
//# sourceMappingURL=draft.d.ts.map