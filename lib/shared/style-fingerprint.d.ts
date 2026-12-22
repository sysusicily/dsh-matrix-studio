/**
 * Compare the HTML we sent with the HTML WeChat stored.
 * Platform rewrites (attribute order, data-*, image host) are not losses.
 */
export declare const DIFFERENCE_CODES: readonly ['missing-bold', 'missing-italic', 'missing-link', 'missing-style', 'missing-block', 'text-changed', 'image-lost'];
export type DifferenceCode = typeof DIFFERENCE_CODES[number];
export interface StyleFact {
    tag: string;
    property: string;
}
export interface HtmlDiff {
    match: boolean;
    codes: DifferenceCode[];
    kept: StyleFact[];
    stripped: StyleFact[];
}
/** Properties the serializer is allowed to emit. */
export declare const STYLE_PROPERTIES: Set<string>;
/** A WeChat-hosted image. The path may change between send and read-back. */
export declare function isWechatImage(url: string | undefined): boolean;
/**
 * Fingerprint diff. `match` is true only when no difference code was recorded.
 * Kept and stripped list the allowlisted declarations we could pair by tag.
 */
export declare function compareHtml(sent: string, received: string): HtmlDiff;
//# sourceMappingURL=style-fingerprint.d.ts.map