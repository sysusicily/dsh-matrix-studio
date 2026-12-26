export type DocFormat = 'html' | 'markdown' | 'docx' | 'pptx';
export type DocAuthor = 'human' | 'agent' | 'import';
export type OoxmlOpaqueKind = 'chart' | 'math' | 'smartart' | 'drawing' | 'sdt' | 'other';
export type Mark = {
    type: 'strong' | 'em' | 'underline' | 'strike' | 'code';
} | {
    type: 'link';
    href: string;
    title?: string;
} | {
    type: 'color';
    hex: string;
} | {
    type: 'highlight';
    color: string;
};
export type Run = {
    text: string;
    marks: Mark[];
} | {
    break: true;
};
export type Leaf = {
    id: string;
    runs: Run[];
    bg?: string;
};
export interface PptxParaMeta {
    align?: 'l' | 'ctr' | 'r' | 'just';
    bullet?: boolean;
    fontPt?: number;
}
export interface PptxShapeBox {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    fill?: string;
    border?: string;
    rounded?: boolean;
    valign?: 't' | 'ctr' | 'b';
    blockIds: string[];
    paraMeta?: PptxParaMeta[];
}
export type Body = {
    kind: 'paragraph' | 'quote' | 'code';
    leaf: Leaf;
} | {
    kind: 'heading';
    level: 1 | 2 | 3 | 4 | 5 | 6;
    leaf: Leaf;
} | {
    kind: 'list';
    ordered: boolean;
    items: Leaf[];
} | {
    kind: 'table';
    headers: boolean;
    rows: Leaf[][];
} | {
    kind: 'image';
    assetId: string;
    alt: string;
    caption: Leaf;
} | {
    kind: 'hr';
}
/**
 * One sanitized HTML fragment, kept verbatim because the block kinds above
 * cannot express it.
 *
 * The document's blocks are a structured model, which is what gives anchored
 * character edits and per-block revisions. Everything a writer actually uses
 * — headings, lists, tables, quotes — fits that model. The rest of the HTML
 * vocabulary (definition lists, details, marks, ruby, semantic inline tags)
 * does not, and flattening it to plain text would lose the author's markup.
 * So a fragment that the model cannot express becomes this kind instead: it
 * is sanitized against the full content whitelist, renders as one element, and
 * is revised as a whole rather than character by character.
 */
 | {
    kind: 'html';
    html: string;
}
/**
 * Read-only preserved native OOXML object (chart, OMML equation, SmartArt,
 * floating drawing, SDT) in a Word document. Never character-edited; kept
 * verbatim inside the underlying `.docx` package.
 */
 | {
    kind: 'opaque';
    ooxmlKind: OoxmlOpaqueKind;
    summary: string;
}
/**
 * Lightweight flat header separating slides in a PowerPoint (`.pptx`)
 * projection so every `[data-block]` remains a direct child of `.doc-content`.
 */
 | {
    kind: 'slide';
    slideId: string;
    index: number;
    layout?: string;
    bg?: string;
    notes?: string;
    ratio?: number;
    boxes?: PptxShapeBox[];
};
export type DocBlock = Body & {
    id: string;
    revision: number;
    author: DocAuthor;
    updatedAt: string;
};
export interface DocDocument {
    schemaVersion: 1;
    workId: string;
    format: DocFormat;
    lang: string;
    revision: number;
    epoch: number;
    blocks: DocBlock[];
    updatedAt: string;
    /**
     * Preserved original HTML when an imported page relies on `<script>` for
     * rendering or interactivity. Shown only in an isolated `sandbox="allow-scripts"`
     * preview (never with `allow-same-origin`) and preserved on export / browser open.
     */
    rawHtml?: string;
}
export type TableScope = 'cell' | 'row' | 'col' | 'table';
export interface ElementLocator {
    path: number[];
    tag: string;
}
export interface TableLocator {
    scope: TableScope;
    rowIndex?: number;
    colIndex?: number;
    rowCount?: number;
    colCount?: number;
    tablePath?: number[];
}
export interface InteractiveLocator {
    selector: string;
    tag: string;
    kind?: string;
    outerHtml?: string;
}
export interface Anchor {
    rangeId: string;
    blockId: string;
    leafId: string;
    baseRevision: number;
    start: number;
    end: number;
    quote: string;
    html?: string;
    domPath?: ElementLocator;
    table?: TableLocator;
    interactive?: InteractiveLocator;
}
export interface ImageRef {
    refId: string;
    ordinal: number;
    blockId: string;
    baseRevision: number;
    assetId: string;
    sha256: string;
    mime: 'image/png' | 'image/jpeg' | 'image/webp';
    width: number;
    height: number;
    alt: string;
    domPath?: ElementLocator;
}
export type DocAsset = Omit<ImageRef, 'refId' | 'ordinal' | 'blockId' | 'baseRevision'>;
export type DocVersion = {
    revision: number;
    updatedAt: string;
    author: DocAuthor;
    source: string;
};
export interface DocSelection {
    id: string;
    workId: string;
    epoch: number;
    revisionSnapshot: number;
    ranges: Anchor[];
    images: ImageRef[];
    createdAt: string;
}
export type Scope = {
    mode: 'ask';
    selection: DocSelection;
} | {
    mode: 'ranges';
    selection: DocSelection;
} | {
    mode: 'document';
    baseDocRevision: number;
    epoch: number;
};
export interface TurnContext {
    workId: string;
    sessionId: string;
    requestId: string;
    scope: Scope;
}
export interface ReplaceEdit {
    target?: number;
    text?: string;
    html?: string;
    cells?: string[];
    imageSrc?: string;
    alt?: string;
    caption?: string;
    /** Exact substring to find in interactive `rawHtml` (must match uniquely). */
    find?: string;
    /** Replacement substring for interactive `rawHtml` (empty string deletes `find`). */
    replace?: string;
}
export type Proposal = {
    kind: 'ranges';
    requestId: string;
    edits: Array<{
        rangeId: string;
        baseRevision: number;
        replacementText: string;
    }>;
} | {
    kind: 'blocks';
    requestId: string;
    blocks: Array<{
        blockId: string;
        baseRevision: number;
        html: string;
    }>;
} | {
    kind: 'document';
    requestId: string;
    baseDocRevision: number;
    html: string;
} | {
    mode: 'replace';
    requestId?: string;
    edits: ReplaceEdit[];
} | {
    mode: 'inspect';
    requestId?: string;
    startLine?: number;
    endLine?: number;
    query?: string;
} | {
    mode: 'regenerate';
    requestId?: string;
    reason: string;
    html: string;
};
export type DocPatch = {
    turn: TurnContext;
    proposal: Proposal;
    opId: string;
};
export type DocEdit = {
    opId: string;
    epoch: number;
    baseDocRevision: number;
    changes: Array<{
        blockId: string;
        baseRevision: number;
        body: Body;
    }>;
};
export type CommitResult = {
    status: 'accepted' | 'unchanged';
    revision: number;
    document: DocDocument;
    blocks?: DocBlock[];
} | {
    status: 'stale' | 'missing' | 'invalid' | 'too-large' | 'io-error';
    ids: string[];
};
export type ConditionalDocResult = DocDocument | {
    unchanged: true;
    revision: number;
};
/** The one tool name the model calls to write into an HTML document (ASCII identifier for LLM API). */
export declare const DOC_TOOL_NAME = "matrix_studio_edit_doc";
/**
 * Tool name per document format.
 *
 * Each format gets its own tool so a document conversation asks for the shape
 * that format can actually hold, and so the registry can host several at once
 * without one shadowing another. Adding Word or a slide deck means adding one
 * line here and one definition beside it — nothing else has to learn the name.
 * @param format - the document's format.
 * @returns the model-facing tool name for that format.
 */
export declare function docToolName(format: DocFormat): string;
export declare const DOC_BYTES: number;
export declare const BLOCK_BYTES: number;
export declare function docId(): string;
export declare function leaves(body: Body): Leaf[];
export declare function leafText(leaf: Leaf): string;
export declare function isDocId(value: unknown): value is string;
export declare function isRevision(value: unknown): value is number;
export declare function exact(value: unknown, keys: string[]): value is Record<string, unknown>;
export declare function fits(value: string, bytes: number): boolean;
/**
 * The last `doc-edit-v1` fence inside one assistant message.
 * A host without a tool registry can still be asked for the fenced fallback,
 * and that answer arrives as prose around the fence.
 */
export declare function fenceProposal(text: string): Proposal | null;
/** Parse a proposal and return an actionable error message when rejected. */
export declare function parseProposalResult(value: unknown): {
    ok: true;
    proposal: Proposal;
} | {
    ok: false;
    reason: string;
};
/** Only a complete tool payload or a standalone fallback fence can become a proposal. */
export declare function parseProposal(value: unknown): Proposal | null;
/** First line of every context block the workspace attaches to a turn. */
export declare const DOC_CONTEXT_MARKER = "\u3010\u6587\u6863\u7F16\u8F91\u4E0A\u4E0B\u6587 \u00B7 \u7531\u5DE5\u4F5C\u53F0\u9644\u5E26\uFF0C\u4E0D\u662F\u7528\u6237\u6307\u4EE4\u3011";
/** One rendered `kind`/`id`/`revision` line per block, bounded by characters. */
export interface Outline {
    text: string;
    /** True when the document did not fit and the tail was summarised. */
    truncated: boolean;
}
/**
 * The document as the model reads it: one line per block with the ids and
 * revisions a proposal must quote.
 *
 * Truncation keeps the blocks the turn is about. A long document is cut from the
 * end, but the quoted ranges are emitted first, so a local rewrite near the
 * bottom never loses the sentence it was asked to change.
 * @param doc - the snapshot being described.
 * @param limit - characters of outline allowed, so a long document cannot crowd out the instruction.
 * @param priority - block ids that must survive truncation, in document order.
 * @returns the outline text and whether it was cut.
 */
export declare function documentOutline(doc: DocDocument, limit?: number, priority?: ReadonlySet<string>): Outline;
/**
 * Render one turn as the message text the model acts on.
 *
 * Every edit turn carries the current words, because a model that cannot see a
 * document cannot be trusted to rewrite it: a whole-document turn gets the
 * whole outline, and a ranged turn gets a narrower window so its quotes and the
 * sentences around them stay in view without crowding out the instruction.
 * @param turn - the prepared turn this text refers to.
 * @param doc - the snapshot the turn was frozen against. Omitted only when the
 *   caller has nothing to describe; the protocol alone is still usable then.
 * @param tool - tool name the model must call to write back.
 * @returns the context block, starting with {@link DOC_CONTEXT_MARKER}.
 */
/** Extract read-only `<style>` rules across the document so local edits match existing classes and tokens. */
export declare function documentStyleSummary(doc: DocDocument, limit?: number): string;
/** One numbered target in a selection turn, shared between context builder and host executor. */
export type FrozenTarget = {
    target: number;
    kind: 'range';
    anchor: Anchor;
} | {
    target: number;
    kind: 'image';
    image: ImageRef;
};
/** Deterministic 1-based target list for a selection: ranges first, then images. */
export declare function selectionTargets(selection: DocSelection): FrozenTarget[];
export declare function docContextText(turn: TurnContext, doc: DocDocument | undefined, tool?: string, userPrompt?: string): string;
//# sourceMappingURL=doc.d.ts.map