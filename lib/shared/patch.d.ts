/**
 * A patch is shown beside a block until the user accepts it.
 * Accept is the only write that changes block text and revision.
 */
import type { Block, Patch, Work } from './work.js';
/** Fixed tool name. Both a registered tool and a parsed object use this shape. */
export declare const PATCH_TOOL_NAME = "matrix_studio_edit_block";
export interface Selection {
    blockId: string;
    quote: string;
    revision: number;
}
export interface TurnResult {
    prose: string;
    patches: Patch[];
    /** Set when the host cannot submit a turn for this work. The draft stays as it was. */
    unavailable?: 'no-work-turn';
}
export type AcceptOutcome = {
    status: 'accepted';
    work: Work;
} | {
    status: 'stale';
} | {
    status: 'missing';
};
export declare function selectionFor(block: Block): Selection;
export declare function isPatch(value: unknown): value is Patch;
/**
 * Read one turn payload. A patch object becomes a patch list.
 * Prose, and anything that is not a patch, leaves the patch list empty.
 */
export declare function parseTurnPayload(input: unknown): {
    prose: string;
    patches: Patch[];
};
/**
 * A selected block keeps only the first patch aimed at it.
 * With no selection every patch stays, and each one is still accepted on its own.
 */
export declare function visiblePatches(selection: Selection | undefined, patches: readonly Patch[]): Patch[];
/** Replace one block when the base revision matches. The input work is not mutated. */
export declare function acceptPatch(work: Work, patch: Patch): AcceptOutcome;
//# sourceMappingURL=patch.d.ts.map