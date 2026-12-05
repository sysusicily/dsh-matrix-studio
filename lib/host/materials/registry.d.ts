/**
 * Recognize what a pasted string or a path is, without touching the network or
 * the disk. Every decision the page shows ("this is a Feishu doc") comes from
 * here, so the rules are testable in one place.
 */
import type { MaterialRequest } from '../../shared/material.js';
export type LinkProvider = 'feishu' | 'tencent-docs' | 'wps' | 'wechat' | 'web';
export interface RecognizedLink {
    provider: LinkProvider;
    url: string;
}
/** The extension of a host path, lowercased and without the dot. */
export declare function extensionOf(path: string): string;
/**
 * Classify a URL by its host and path. A document URL is not fetched here; this
 * only decides which provider would be asked.
 */
export declare function recognizeLink(input: string): RecognizedLink | undefined;
/** True when the input looks like a URL rather than a sentence. */
export declare function looksLikeLink(input: string): boolean;
/**
 * Classify one request. A path is judged by its extension; a URL by its host;
 * text with neither is treated as pasted body.
 */
export declare function classify(request: MaterialRequest): MaterialRequest['kind'] | 'unknown';
/** Whether this build can fetch the link: the provider needs a tool the host must have. */
export type LinkSupport = 'supported' | 'needs-tool' | 'not-a-document';
export declare function linkSupport(input: string): LinkSupport;
//# sourceMappingURL=registry.d.ts.map