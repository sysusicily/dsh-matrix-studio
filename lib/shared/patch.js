/**
 * A patch is shown beside a block until the user accepts it.
 * Accept is the only write that changes block text and revision.
 */
import { parseInline, runsAllowed } from './inline-runs.js';
/** Fixed tool name. Both a registered tool and a parsed object use this shape. */
export const PATCH_TOOL_NAME = 'matrix_studio_edit_block';
export function selectionFor(block) {
    return { blockId: block.id, quote: block.text, revision: block.revision };
}
export function isPatch(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value))
        return false;
    const raw = value;
    return typeof raw.blockId === 'string'
        && raw.blockId.length > 0
        && typeof raw.baseRevision === 'number'
        && Number.isInteger(raw.baseRevision)
        && raw.baseRevision >= 1
        && typeof raw.replacement === 'string';
}
/**
 * Read one turn payload. A patch object becomes a patch list.
 * Prose, and anything that is not a patch, leaves the patch list empty.
 */
export function parseTurnPayload(input) {
    if (typeof input === 'string')
        return { prose: input, patches: [] };
    if (isPatch(input))
        return { prose: '', patches: [{ ...input }] };
    if (Array.isArray(input))
        return { prose: '', patches: input.filter(isPatch).map(patch => ({ ...patch })) };
    if (input === null || typeof input !== 'object')
        return { prose: '', patches: [] };
    const raw = input;
    if (raw.name === PATCH_TOOL_NAME || raw.name === '提出块编辑')
        return parseTurnPayload(raw.input ?? raw.arguments);
    const prose = typeof raw.prose === 'string' ? raw.prose : typeof raw.text === 'string' ? raw.text : '';
    const patches = Array.isArray(raw.patches) ? raw.patches.filter(isPatch).map(patch => ({ ...patch })) : [];
    return { prose, patches };
}
/**
 * A selected block keeps only the first patch aimed at it.
 * With no selection every patch stays, and each one is still accepted on its own.
 */
export function visiblePatches(selection, patches) {
    if (selection === undefined)
        return patches.map(patch => ({ ...patch }));
    const match = patches.find(patch => patch.blockId === selection.blockId);
    return match === undefined ? [] : [{ ...match }];
}
/** Replace one block when the base revision matches. The input work is not mutated. */
export function acceptPatch(work, patch) {
    const index = work.blocks.findIndex(block => block.id === patch.blockId);
    if (index < 0)
        return { status: 'missing' };
    const block = work.blocks[index];
    if (block.revision !== patch.baseRevision)
        return { status: 'stale' };
    return {
        status: 'accepted',
        work: {
            ...work,
            blocks: work.blocks.map((item, itemIndex) => {
                if (itemIndex !== index)
                    return { ...item };
                const parsed = runsAllowed(work.channel, item.kind)
                    ? parseInline(patch.replacement)
                    : { text: patch.replacement };
                const { runs: _previous, ...rest } = item;
                return {
                    ...rest,
                    text: parsed.text,
                    revision: item.revision + 1,
                    ...(parsed.runs === undefined ? {} : { runs: parsed.runs }),
                };
            }),
            evidence: work.evidence.map(item => ({ ...item })),
        },
    };
}
//# sourceMappingURL=patch.js.map