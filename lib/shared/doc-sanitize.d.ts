import { type DefaultTreeAdapterTypes as Tree } from 'parse5';
import { leaves, leafText, type Anchor, type Body, type DocDocument, type DocEdit, type DocSelection, type ElementLocator, type Proposal, type TableLocator } from './doc.js';
export { leaves, leafText };
/** Rebuild a detached body, never persist client-supplied block metadata. */
export declare function validateBody(value: unknown): Body;
export declare const ASSET_SRC_PATTERN: RegExp;
/** Collect every managed image `assetId` referenced by `image` blocks or `asset:<sha256>` inside `html` blocks. */
export declare function extractManagedAssets(blocks: readonly Body[]): string[];
type AssetUrl = (id: string) => string;
export declare function renderBody(body: Body, assetUrl?: AssetUrl): string;
export declare function renderDocument(doc: DocDocument, title: string, assetUrl?: AssetUrl, options?: {
    annotate?: boolean;
    trusted?: boolean;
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
/** Plain-text representation of a structured table block for whole-table quoting. */
export declare function tableBlockText(block: Extract<Body, {
    kind: 'table';
}>): string;
/** Visible text of a stored HTML fragment, skipping `<style>` declarations. */
export declare function htmlBlockText(html: string): string;
/** The document snapshot is informational: only touched blocks and epoch must still match. */
export declare function validateSelection(doc: DocDocument, s: DocSelection): void;
export declare function applyRanges(doc: DocDocument, s: DocSelection, p: Extract<Proposal, {
    kind: 'ranges';
}>): DocEdit['changes'];
/** Scope all `<style>` tags inside a local HTML fragment to `[data-block="<blockId>"]`. */
export declare function scopeBlockHtmlStyles(html: string, blockId: string): {
    ok: true;
    html: string;
} | {
    ok: false;
    reason: string;
};
/** Replace one same-level text anchor and return the block change a human save can commit. */
export declare function manualTextChange(doc: DocDocument, anchor: Anchor, replacement: string): DocEdit['changes'];
/** Find a descendant element inside `root` by deterministic child-element index path. */
export declare function findElementByPath(root: Tree.Element, path: readonly number[]): Tree.Element | undefined;
/** Replace only the subtree at `locator` inside `blockHtml`, leaving all sibling nodes byte-untouched. */
export declare function replaceSubtreeByPath(blockHtml: string, locator: ElementLocator, replacementHtml: string, blockId: string): {
    ok: true;
    html: string;
} | {
    ok: false;
    reason: string;
};
/** Replace the `src` (and optional `alt`) of a targeted `<img>` inside a rich HTML block with a managed `asset:<id>` reference. */
export declare function replaceImageByPath(blockHtml: string, locator: ElementLocator | undefined, assetId: string, alt?: string): {
    ok: true;
    html: string;
} | {
    ok: false;
    reason: string;
};
export interface HtmlTableGridCell {
    cell: Tree.Element;
    originRow: number;
    originCol: number;
    colspan: number;
    rowspan: number;
}
export interface HtmlTableGrid {
    rows: Tree.Element[];
    grid: (HtmlTableGridCell | undefined)[][];
    colCount: number;
}
/** Expand a `<table>` (including `colspan` / `rowspan`) into a 2D logical grid matrix. */
export declare function buildHtmlTableGrid(tableEl: Tree.Element): HtmlTableGrid;
/** Replace one row in a structured `table` block or a rich HTML `<table>`, checking column alignment. */
export declare function replaceTableRow(body: Body, locator: TableLocator, replacementRowHtml: string, blockId: string): {
    ok: true;
    body: Body;
} | {
    ok: false;
    reason: string;
};
/** Replace one logical column in a structured `table` block or a rich HTML `<table>`, preserving all other columns. */
export declare function replaceTableCol(body: Body, locator: TableLocator, cells: readonly string[], blockId: string): {
    ok: true;
    body: Body;
} | {
    ok: false;
    reason: string;
};
/** Sanitize and scope an inline HTML fragment for splicing into a text range. */
export declare function prepareInlineHtmlFragment(inlineHtml: string, blockId: string): {
    ok: true;
    html: string;
} | {
    ok: false;
    reason: string;
};
/** Splice a placeholder slot into one leaf of a structured block, returning the slot mapping. */
export declare function spliceStructuredLeafInlineSlot(body: Body, anchor: Anchor, cleanInlineHtml: string): {
    ok: true;
    marker: string;
    html: string;
} | {
    ok: false;
    reason: string;
};
/** Finalize a structured block with one or more spliced inline-HTML slots into a validated HTML block. */
export declare function finalizeStructuredInlineSlots(body: Body, slots: ReadonlyMap<string, string>): {
    ok: true;
    body: Body;
} | {
    ok: false;
    reason: string;
};
/**
 * Upgrade a selected text range inside a structured paragraph/heading/quote/list/table
 * or HTML block by splicing sanitized inline HTML at `[start, end)`.
 */
export declare function spliceTextAsInlineHtml(body: Body, anchor: Anchor, inlineHtml: string, blockId: string): {
    ok: true;
    body: Body;
} | {
    ok: false;
    reason: string;
};
/**
 * Verify that a fallback whole-document regeneration (`mode: "regenerate"`)
 * did not drop or alter non-adjusted regions' rendered text or managed images.
 */
export declare function verifyNonAdjustedPreserved(oldDoc: DocDocument, newBodies: readonly Body[], editedBlockIds: ReadonlySet<string>): {
    ok: true;
} | {
    ok: false;
    missingTexts: string[];
    missingAssets: string[];
    reason: string;
};
//# sourceMappingURL=doc-sanitize.d.ts.map