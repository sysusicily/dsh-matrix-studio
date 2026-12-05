/**
 * Whole-article versions, shared by the host store and the page.
 *
 * A version is a snapshot of the body at one moment. Adopting an answer or
 * restoring an older version both append a new number, so the version strip
 * works as an undo history rather than a mutable pointer.
 */
export const VERSION_ORIGINS = ['turn', 'restore', 'manual'];
/** How many versions one work keeps. A delivered version is never pruned. */
export const VERSION_RETAIN = 20;
/** A version number the page can trust: a positive integer. */
export function isVersionNumber(value) {
    return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}
//# sourceMappingURL=version.js.map