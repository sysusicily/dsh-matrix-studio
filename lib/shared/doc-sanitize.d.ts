import { leaves, leafText, type Body, type DocDocument, type DocEdit, type DocSelection, type Proposal } from './doc.js';
export { leaves, leafText };
/** Rebuild a detached body, never persist client-supplied block metadata. */
export declare function validateBody(value: unknown): Body;
type AssetUrl = (id: string) => string;
export declare function renderBody(body: Body, assetUrl?: AssetUrl): string;
export declare function renderDocument(doc: DocDocument, title: string, assetUrl?: AssetUrl, options?: {
    annotate?: boolean;
}): string;
/**
 * Assert that one HTML string is a single element this package may store.
 * Walks the parsed tree without rebuilding, so validating a document on read
 * costs one parse rather than one parse and one serialize per block.
 * @param html - the fragment as stored.
 * @throws `invalid` when the fragment is not exactly one safe element.
 */
export declare function checkFragment(html: string): void;
/**
 * Rebuild one HTML fragment against the content whitelist.
 *
 * Active subtrees are dropped whole; an unknown wrapper is unwrapped so its
 * words survive; a disallowed attribute is removed rather than the element. The
 * result is exactly one element — a `<div>` wrapper when the input had several —
 * because one stored block renders as one element.
 * @param html - untrusted fragment.
 * @returns the sanitized single-element fragment.
 */
export declare function sanitizeFragment(html: string): string;
/** Untrusted HTML cannot mint asset references or import persistent IDs. */
export declare function parseHtml(html: string): Body[];
export type DocHtmlValidation = {
    ok: true;
    blocks: number;
} | {
    ok: false;
    errors: string[];
    reason: string;
};
/** Format validation errors as a direct self-repair instruction for the agent. */
export declare function formatHtmlValidationFeedback(errors: readonly string[], tool?: string): string;
/**
 * Pre-validate an HTML document proposal before returning success to the model.
 *
 * Collects all structural, CSS, escaping, and renderability issues at once so
 * the agent receives concrete diagnostics and can auto-repair in a single retry.
 */
export declare function validateDocHtml(html: string): DocHtmlValidation;
/** Visible text of a stored HTML fragment, skipping `<style>` declarations. */
export declare function htmlBlockText(html: string): string;
/** The document snapshot is informational: only touched blocks and epoch must still match. */
export declare function validateSelection(doc: DocDocument, s: DocSelection): void;
export declare function applyRanges(doc: DocDocument, s: DocSelection, p: Extract<Proposal, {
    kind: 'ranges';
}>): DocEdit['changes'];
//# sourceMappingURL=doc-sanitize.d.ts.map