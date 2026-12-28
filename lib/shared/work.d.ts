/**
 * One work belongs to one channel. A patch is data until a later change accepts it.
 * Ordinary save writes the blocks it is given and does not bump revisions.
 */
import type { ChannelId } from './domain.js';
import { type InlineRun } from './inline-runs.js';
export declare const WORK_VERSION = 1;
export type WorkStatus = '创作中' | '待确认' | '已交付' | '待复核';
export declare const WORK_STATUSES: readonly WorkStatus[];
export declare const XHS_KINDS: readonly ['cover', 'title', 'paragraph', 'tags'];
/**
 * WeChat kinds. `heading`, `quote`, `list`, and `image` were added with the
 * creation pipeline; older works carry only the first five and still parse.
 */
export declare const WX_KINDS: readonly ['cover', 'title', 'digest', 'paragraph', 'source', 'heading', 'quote', 'list', 'image'];
export declare const WORK_TITLE_MAX = 80;
/** Field limits for a work's brief. Only the topic is required. */
export declare const BRIEF_LIMITS: {
    readonly topic: 200;
    readonly requirements: 2000;
    readonly audience: 80;
    readonly tone: 80;
    readonly length: 40;
};
/**
 * What the user wants written. Stored on the work so a later session can pick
 * up the same intent. Empty optional fields are omitted, not stored as blanks.
 */
export interface Brief {
    topic: string;
    requirements?: string;
    audience?: string;
    tone?: string;
    length?: string;
    updatedAt: string;
}
export interface Block {
    id: string;
    kind: string;
    revision: number;
    text: string;
    /**
     * Where an image block points: a host path or an https URL. Caption stays in
     * `text`; this is what the draft write uploads and the preview resolves. Absent
     * on every non-image block and on image blocks the user typed without one.
     */
    ref?: string;
    /**
     * Bold, italic, and links. Absent means the whole `text` is plain.
     * Only WeChat paragraph, heading, quote, and list blocks may carry this.
     */
    runs?: InlineRun[];
}
export type { InlineRun };
/** How a draft read-back compared with the HTML we sent. Absent on older receipts. */
export type Fidelity = 'match' | 'mismatch' | 'unread';
export type WxContentType = 'article' | 'tietu';
export type TietuCardSource = 'template' | 'upload' | 'ai-image';
export type TietuTemplateKind = 'cover' | 'compare' | 'grid' | 'showcase' | 'steps' | 'cta';
export type TietuSkinId = 'sage' | 'dark' | 'warm';
export type TietuAspectRatio = '3:4' | '1:1' | '4:3';
export interface TietuCardPayload {
    badge?: string;
    heading: string;
    subheading?: string;
    bullets?: string[];
    highlight?: string;
}
export interface TietuCard {
    id: string;
    order: number;
    source: TietuCardSource;
    templateKind?: TietuTemplateKind;
    skinId?: TietuSkinId;
    aspectRatio: TietuAspectRatio;
    payload?: TietuCardPayload;
    /** Local asset filename relative to work assets dir or absolute path. */
    assetPath?: string;
    /** Cached WeChat permanent material media_id for unchanged uploads. */
    wxMediaId?: string;
    wxMediaHash?: string;
}
export interface TietuBottomSettings {
    locationNote?: string;
    rewardNote?: string;
    openComment?: boolean;
    fansOnlyComment?: boolean;
    linkNote?: string;
}
export interface TietuSpec {
    shortTitle: string;
    description: string;
    tags: string[];
    skinId: TietuSkinId;
    aspectRatio: TietuAspectRatio;
    cards: TietuCard[];
    settings?: TietuBottomSettings;
}
export interface WxCoverCrop {
    ratio235?: string;
    ratio11?: string;
    filename?: string;
    mime?: string;
    dataUrl?: string;
    assetPath?: string;
}
export interface WxMediaCacheEntry {
    mediaId: string;
    url?: string;
}
export interface Evidence {
    id: string;
    source: string;
    capturedAt: string;
    excerpt: string;
}
export interface Patch {
    blockId: string;
    baseRevision: number;
    replacement: string;
}
/** Official draft id returned after a successful write. The secret store does not hold this. */
export interface DeliveryReceipt {
    draftId: string;
    /**
     * Body version the draft was written from. Versions are pruned oldest-first,
     * and the one a delivered work points at must survive. Absent on works
     * delivered before versions existed.
     */
    version?: number;
    /** Absent on receipts written before read-back existed. */
    fidelity?: Fidelity;
    /** Stable difference codes. Present only when fidelity is `mismatch`. */
    differences?: string[];
}
export interface Work {
    version: typeof WORK_VERSION;
    id: string;
    channel: ChannelId;
    status: WorkStatus;
    title: string;
    /** Last edit reported by the document store; never inferred from the session. */
    updatedAt?: string;
    /** Document format for `channel: 'doc'` works (`'html'` when omitted on older files). */
    docFormat?: 'html' | 'markdown' | 'docx' | 'pptx';
    blocks: Block[];
    evidence: Evidence[];
    /**
     * Harness session bound to this work.
     * Absent on files written before binding existed. The transcript stays in the host session.
     */
    sessionId?: string;
    /** Present after a draft write. Absent on works that have not been delivered. */
    receipt?: DeliveryReceipt;
    /** Official account this work belongs to. Xiaohongshu works omit it. */
    accountId?: string;
    /** What the user wants written. Absent on works that never filled the topic card. */
    brief?: Brief;
    /** Materials this work draws on. Bodies live in snapshots, not here. */
    sources?: SourceRef[];
    /** WeChat creation mode (`'article'` when omitted on legacy `wx` works). */
    wxType?: WxContentType;
    /** Selected mobile typography template id for WeChat articles. */
    articleThemeId?: string;
    /** Canonical WeChat Draft Box-compatible inline-style HTML for `wxType === 'article'`. */
    articleHtml?: string;
    /** Explicit digest text for WeChat articles. */
    articleDigest?: string;
    /** Dual-ratio cover metadata for WeChat articles. */
    coverCrop?: WxCoverCrop;
    /** Structured state for `wxType === 'tietu'` image-posts. */
    tietu?: TietuSpec;
    /** Source work id when created via Article <-> Tietu cross-format conversion. */
    derivedFromWorkId?: string;
    /** Per-account sha256 -> WeChat media_id cache for incremental `draft/update`. */
    mediaCache?: Record<string, Record<string, WxMediaCacheEntry>>;
    /** True when local edits occurred after the last successful draft push/update. */
    dirtySinceSync?: boolean;
}
/**
 * One material a work draws on. The body is a separate snapshot file keyed by
 * `id`; the digest proves which snapshot a prompt used.
 */
export interface SourceRef {
    id: string;
    kind: SourceKind;
    title: string;
    /** Where it came from: a host path, a document URL, or `pasted`. */
    origin: string;
    /** sha256 of the normalized Markdown. */
    digest: string;
    chars: number;
    truncated: boolean;
    capturedAt: string;
    /** Which channel produced it, for troubleshooting. Never a credential. */
    provider: SourceProvider;
}
export type SourceKind = 'local-text' | 'local-doc' | 'image' | 'cloud-doc' | 'pasted';
export type SourceProvider = 'builtin' | 'office-kit' | 'office-wps' | 'office-tencent' | 'feishu' | 'tencent-docs' | 'wps-cli' | 'wps-mcp' | 'web-fetch';
/** A work may draw on at most this many materials. */
export declare const SOURCE_LIMIT = 12;
/** Count characters the way a reader counts them, not UTF-16 units. */
export declare function charCountOf(value: string): number;
export declare class WorkStoreError extends Error {
    constructor(message: string);
}
export interface WorkFileError {
    id: string;
    message: string;
}
export interface WorkList {
    works: Work[];
    errors: WorkFileError[];
}
export declare function createWorkId(): string;
export declare function assertWorkId(id: string): string;
export declare function assertSessionId(id: unknown): string;
export declare function createBlock(id: string, kind: string, text: string, ref?: string): Block;
/** A new work records the channel and starts in 创作中. Revisions are untouched because there are no blocks yet. */
export declare function newWork(channel: ChannelId, id?: string, title?: string): Work;
/**
 * Append evidence and copy blocks so their text and revision stay the same.
 * This does not write the file.
 */
export declare function withEvidence(work: Work, evidence: Evidence): Work;
/** Replace the status. Block text, revision, title, and evidence stay as they were. */
export declare function withStatus(work: Work, status: WorkStatus): Work;
/** Record a draft id and mark the work delivered. Block text and revision stay as they were. */
export declare function withDelivery(work: Work, draftId: string, version?: number): Work;
/**
 * Record a draft id together with the read-back result.
 * A failed read-back leaves the work in 待复核. A mismatch is still delivered.
 */
export declare function withFidelity(work: Work, draftId: string, fidelity: Fidelity, options?: {
    version?: number;
    differences?: readonly string[];
}): Work;
/** Resolve a WeChat work's creation type; legacy `wx` works without `wxType` default to `'article'`. */
export declare function wxTypeOf(work: Work): WxContentType;
export declare function withWxType(work: Work, wxType: WxContentType): Work;
export declare function withArticleContent(work: Work, patch: {
    title?: string;
    articleHtml?: string;
    articleThemeId?: string;
    articleDigest?: string;
    coverCrop?: WxCoverCrop;
}, now?: string): Work;
export declare function withTietu(work: Work, tietu: TietuSpec, now?: string): Work;
export declare function withMediaCache(work: Work, accountId: string, entries: Readonly<Record<string, WxMediaCacheEntry>>): Work;
export declare function withDerivedFrom(work: Work, sourceWorkId: string): Work;
export declare function validDocTitle(title: string): boolean;
/** Replace the title. Block text, revision, status, and evidence stay as they were. */
export declare function withTitle(work: Work, title: string): Work;
/** A patch record. Creating one does not read or write a work. */
export declare function createPatch(blockId: string, baseRevision: number, replacement: string): Patch;
/** Record which official account owns the work. Block text and revision stay as they were. */
export declare function withAccount(work: Work, accountId: string): Work;
/** Record the document format on a `doc` work (`'html'` | `'markdown'` | `'docx'` | `'pptx'`). */
export declare function withDocFormat(work: Work, docFormat: 'html' | 'markdown' | 'docx' | 'pptx'): Work;
/** Record the harness session id. Block text, revision, and evidence stay as they were. */
export declare function withSession(work: Work, sessionId: string): Work;
/**
 * Replace the brief. Only the topic is required; blank optional fields are
 * dropped rather than stored as empty strings.
 */
export declare function withBrief(work: Work, input: BriefInput, now?: string): Work;
/** Fields a caller supplies; `updatedAt` is stamped by the store, not the page. */
export type BriefInput = Omit<Brief, 'updatedAt'> & {
    updatedAt?: string;
};
/**
 * Validate and normalize a brief. Throws `WorkStoreError` rather than silently
 * trimming an over-long field, so a rejected save leaves the file as it was.
 */
export declare function normalizeBrief(input: BriefInput, now?: string): Brief;
/** Record the materials this work draws on. Block text and revision stay as they were. */
export declare function withSources(work: Work, sources: readonly SourceRef[]): Work;
/** Copy a block's own fields, including an image reference when it has one. */
export declare function copyBlock(block: Block): Block;
/** Record a draft id and a version. Used by tests that seed a delivered work. */
export declare function withReceiptVersion(work: Work, draftId: string, version: number): Work;
/** Replace the whole body with a new block list.
 *
 * Only adoption and restore use this: it is the one path that may drop blocks
 * wholesale. Every other write keeps the stored blocks and their revisions, so
 * a patch cannot be applied by accident.
 */
export declare function withBlocks(work: Work, blocks: readonly Block[]): Work;
export declare function parseWork(input: unknown): Work;
//# sourceMappingURL=work.d.ts.map