import { type Block, type Work } from '../shared/work.js';
import { type VersionOrigin, type VersionSummary } from '../shared/version.js';
export declare const VERSION_RETAIN = 20;
export interface WorkVersion {
    version: 1;
    workId: string;
    /** 1-based, never reused. */
    n: number;
    createdAt: string;
    origin: VersionOrigin;
    title: string;
    blocks: Block[];
    /** sha256 over the Markdown form of the blocks. */
    digest: string;
}
export declare class VersionStoreError extends Error {
    constructor(message: string);
}
/** A digest over the block text in order, so two runs over the same content agree. */
export declare function digestOf(blocks: readonly Block[]): Promise<string>;
/** Every stored version, newest first. A bad file is skipped, not fatal. */
export declare function listVersions(root: string, workId: string): Promise<VersionSummary[]>;
/** One version, or undefined when that number is not stored. */
export declare function readVersion(root: string, workId: string, n: number): Promise<WorkVersion | undefined>;
/**
 * Append one version. The caller supplies the blocks and origin; the number and
 * digest are assigned here so two callers cannot pick the same number.
 */
export declare function appendVersion(root: string, input: {
    workId: string;
    title: string;
    blocks: readonly Block[];
    origin: WorkVersion['origin'];
    /** A version number to keep regardless of age (a delivered work's body). */
    keep?: number;
    now?: string;
}): Promise<WorkVersion>;
/** Keep a version that a delivered work points at, even if it is old. */
export declare function pinDelivered(root: string, workId: string, n: number): Promise<void>;
/** Remove every version of a work. Failures are reported to the caller. */
export declare function removeVersions(root: string, workId: string): Promise<void>;
/** The title a version carries, falling back to the work's own title. */
export declare function titleOfVersion(work: Pick<Work, 'title'>, version: WorkVersion | undefined): string;
//# sourceMappingURL=versions.d.ts.map