/**
 * Materials a work draws on.
 *
 * The work file keeps only a reference (id, kind, title, origin, digest). The
 * body lives in a snapshot file, so a work file stays small and a document that
 * changes later cannot silently alter a prompt that was already sent.
 */
import type { SourceKind, SourceProvider } from './work.js';
/** A snapshot body, stored once per (origin, digest). */
export interface MaterialSnapshot {
    id: string;
    workId: string;
    kind: SourceKind;
    provider: SourceProvider;
    title: string;
    origin: string;
    digest: string;
    capturedAt: string;
    /** Normalized Markdown. Tables are Markdown tables; images keep a reference. */
    markdown: string;
    chars: number;
    /** Headings found in the body, used to trim under budget without losing shape. */
    outline: string[];
    /** Image references found in the body, as they appeared. */
    images: string[];
    /** True when the source was longer than the per-snapshot bound. */
    truncated: boolean;
}
/** What the page asks the host to fetch. */
export interface MaterialRequest {
    kind: 'local-text' | 'local-doc' | 'image' | 'cloud-doc' | 'pasted';
    /** Host path for a local file. */
    path?: string;
    /** Document URL for a cloud document. */
    url?: string;
    /** Pasted body. */
    text?: string;
    /** Optional title when the source cannot name itself. */
    title?: string;
}
/** Why a fetch failed. Each maps to one sentence the page can show. */
export type MaterialFailure = 'tool-missing' | 'logged-out' | 'not-connected' | 'not-authorized' | 'denied' | 'unsupported-format' | 'unsupported-link' | 'drive-required' | 'too-large' | 'image-too-large' | 'image-unsupported' | 'office-unavailable' | 'unreadable' | 'network' | 'failed';
export interface MaterialOutcome {
    ok: boolean;
    /** Present on success. */
    material?: MaterialSnapshot;
    /** Present on success: the updated work with the new source reference. */
    sources?: Array<{
        id: string;
        title: string;
        kind: SourceKind;
        digest: string;
    }>;
    /** Present on failure. */
    failure?: MaterialFailure;
    /** Short platform text for an unrecognized failure. Never a credential. */
    detail?: string;
    /** True when the same origin and digest were already stored. */
    reused?: boolean;
    /**
     * True when this origin was already on the work but its body changed, so a
     * new snapshot was added and the old one kept. The page says 来源已更新.
     */
    updated?: boolean;
}
/** Per-snapshot body bound. Longer sources are cut and marked. */
export declare const MATERIAL_BODY_MAX = 200000;
/** Default budget for materials in one prompt. */
export declare const MATERIAL_BUDGET_CHARS = 60000;
/** One material as it enters the prompt. */
export interface MaterialExcerpt {
    id: string;
    title: string;
    text: string;
    /** True when the text is a excerpt of the snapshot rather than all of it. */
    partial: boolean;
}
/**
 * Trim materials to fit the prompt budget.
 *
 * Order is newest first, and each material contributes its outline before any
 * body, so a trimmed prompt still shows the shape of the source. The result
 * says which ones were trimmed; it never drops a material without saying so.
 */
export declare function budgetMaterials(materials: readonly {
    id: string;
    title: string;
    markdown: string;
    outline: readonly string[];
    kind: SourceKind;
}[], budget?: number): {
    excerpts: MaterialExcerpt[];
    usedChars: number;
    trimmed: string[];
};
/** Rough character count a user sees before sending. */
export declare function estimatePromptChars(excerpts: readonly MaterialExcerpt[]): number;
//# sourceMappingURL=material.d.ts.map