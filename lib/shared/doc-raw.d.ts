import type { Anchor } from './doc.js';
/**
 * Build a compact structural map of an interactive `rawHtml` document:
 * `<style>` ranges + `:root` variables, `<body>` major landmarks, and `<script>`
 * top-level symbol declarations with 1-based line numbers.
 */
export declare function buildRawHtmlMap(rawHtml: string, limit?: number): string;
/**
 * Extract compact, high-signal line windows from `rawHtml` around hits matching
 * interactive anchors and the user's latest prompt. Strictly bounded by `budget`.
 */
export declare function sliceRawHtml(rawHtml: string, options?: {
    anchors?: readonly Anchor[];
    userPrompt?: string;
    budget?: number;
}): string;
/**
 * On-demand read-only slice lookup for `mode: "inspect"`.
 * Bounded to at most 120 lines and 6 KB per call.
 */
export declare function inspectRawHtmlSlice(rawHtml: string, args: {
    startLine?: number;
    endLine?: number;
    query?: string;
}): {
    ok: true;
    text: string;
    totalLines: number;
} | {
    ok: false;
    reason: string;
};
//# sourceMappingURL=doc-raw.d.ts.map