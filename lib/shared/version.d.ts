/**
 * Whole-article versions, shared by the host store and the page.
 *
 * A version is a snapshot of the body at one moment. Adopting an answer or
 * restoring an older version both append a new number, so the version strip
 * works as an undo history rather than a mutable pointer.
 */
import type { Block, Work } from './work.js';
export declare const VERSION_ORIGINS: readonly ['turn', 'restore', 'manual'];
export type VersionOrigin = typeof VERSION_ORIGINS[number];
/** One row of the version strip. */
export interface VersionSummary {
    n: number;
    createdAt: string;
    origin: VersionOrigin;
    title: string;
    /** Reader-visible characters in the body, for a quick sense of size. */
    chars: number;
}
/** Result of adopting or restoring: the written work plus the new version. */
export interface AdoptOutcome {
    work: Work;
    version: VersionSummary;
}
/** One stored version, as the canvas reads it. Blocks are copied, never aliased. */
export interface VersionView {
    n: number;
    createdAt: string;
    origin: VersionOrigin;
    title: string;
    blocks: Block[];
}
/** How many versions one work keeps. A delivered version is never pruned. */
export declare const VERSION_RETAIN = 20;
/** A version number the page can trust: a positive integer. */
export declare function isVersionNumber(value: unknown): value is number;
//# sourceMappingURL=version.d.ts.map