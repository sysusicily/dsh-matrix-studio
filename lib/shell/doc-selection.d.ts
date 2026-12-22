import { type Anchor, type DocBlock, type ElementLocator, type TableScope } from '../shared/doc.js';
export declare function paperRange(root: HTMLElement): Range | undefined;
export declare function selectRange(range: Range): void;
/**
 * The single text container for a selection whose words all sit at the same
 * level. A heading plus the paragraph under it, or two cards, returns nothing.
 */
export declare function sameLevelTextHost(root: HTMLElement, range: Range): HTMLElement | undefined;
export declare function leafRange(el: HTMLElement, start: number, end: number): Range;
export declare function bookmarkLeaves(root: HTMLElement, range: Range): () => void;
export declare function captureRanges(root: HTMLElement, blocks: DocBlock[], range: Range, existing: Anchor[], zh: boolean): Anchor[];
/** Compute deterministic child-element index path from `blockRoot` to `target`. */
export declare function computeElementLocator(blockRoot: HTMLElement, target: HTMLElement): ElementLocator;
/** Find a descendant element inside `blockRoot` by deterministic child-element path. */
export declare function resolveElementByPath(blockRoot: HTMLElement, path: readonly number[]): HTMLElement | undefined;
export interface DomTableCellEntry {
    cell: HTMLTableCellElement;
    originRow: number;
    originCol: number;
    colspan: number;
    rowspan: number;
}
export interface DomTableGrid {
    rows: HTMLTableRowElement[];
    grid: (DomTableCellEntry | undefined)[][];
    colCount: number;
    findCell(cell: Element): DomTableCellEntry | undefined;
    cellsInCol(colIndex: number): HTMLTableCellElement[];
}
/** Expand a DOM `<table>` (including `colspan`/`rowspan`) into a 2D logical grid. */
export declare function buildDomTableGrid(table: HTMLTableElement): DomTableGrid;
/** Capture an anchor for a table cell, logical row, logical column, or whole table. */
export declare function captureTableScopeAnchor(root: HTMLElement, block: DocBlock, table: HTMLTableElement, scope: TableScope, rowIndex: number, colIndex: number, existing: Anchor[], zh: boolean): Anchor | undefined;
/** Build anchors for a picked block or HTML object element (paragraph, heading, list, quote, code, table, card, grid, SVG, etc.). */
export declare function captureElementAnchors(root: HTMLElement, block: DocBlock, el: HTMLElement, existing: Anchor[], zh: boolean): Anchor[];
/** Build a single anchor for a picked HTML object block (table, card, grid, callout, hero, SVG, code, quote, paragraph, heading). */
export declare function captureElementAnchor(root: HTMLElement, block: DocBlock, el: HTMLElement, existing: Anchor[], zh: boolean): Anchor | undefined;
export declare const captureTableAnchor: typeof captureElementAnchor;
export declare function findHighlight(root: HTMLElement, blocks: DocBlock[], anchor: Anchor): Range | undefined;
//# sourceMappingURL=doc-selection.d.ts.map