import type { MaterialSnapshot } from '../../shared/material.js';
import type { SourceKind, SourceProvider } from '../../shared/work.js';
export declare class MaterialStoreError extends Error {
    constructor(message: string);
}
/** sha256 over the normalized Markdown, hex encoded with a `sha256:` prefix. */
export declare function digestMarkdown(markdown: string): Promise<string>;
/** Headings in order, for a trimmed prompt that still shows the source's shape. */
export declare function outlineOf(markdown: string): string[];
/** Image references found in the body, in order. */
export declare function imagesOf(markdown: string): string[];
/** Cut the body at the per-snapshot bound, on a line boundary when possible. */
export declare function clampBody(markdown: string): {
    markdown: string;
    truncated: boolean;
};
/** Every snapshot of one work. A corrupt file is skipped, not fatal. */
export declare function listMaterials(root: string, workId: string): Promise<MaterialSnapshot[]>;
export declare function readMaterial(root: string, workId: string, id: string): Promise<MaterialSnapshot | undefined>;
/** Find a stored snapshot with the same origin and digest, so a re-add is a no-op. */
export declare function findSame(root: string, workId: string, origin: string, digest: string): Promise<MaterialSnapshot | undefined>;
export interface StoreInput {
    id: string;
    workId: string;
    kind: SourceKind;
    provider: SourceProvider;
    title: string;
    origin: string;
    markdown: string;
    /** Set when the provider already cut the body, so the snapshot reports it. */
    truncated?: boolean;
    now?: string;
}
/** Write one snapshot. The body is clamped here, so no caller can exceed the bound. */
export declare function storeMaterial(root: string, input: StoreInput): Promise<{
    snapshot: MaterialSnapshot;
    reused: boolean;
}>;
/** Remove one snapshot. A missing file is not an error. */
export declare function removeMaterial(root: string, workId: string, id: string): Promise<void>;
/**
 * Remove every snapshot of a work when the work is deleted. Failures are
 * reported to the caller, which logs them without failing the delete.
 */
export declare function removeMaterials(root: string, workId: string): Promise<void>;
//# sourceMappingURL=store.d.ts.map