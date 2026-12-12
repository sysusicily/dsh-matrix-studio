import { type Anchor, type DocBlock } from '../shared/doc.js';
export declare function paperRange(root: HTMLElement): Range | undefined;
export declare function selectRange(range: Range): void;
export declare function leafRange(el: HTMLElement, start: number, end: number): Range;
export declare function bookmarkLeaves(root: HTMLElement, range: Range): () => void;
export declare function captureRanges(root: HTMLElement, blocks: DocBlock[], range: Range, existing: Anchor[], zh: boolean): Anchor[];
export declare function findHighlight(root: HTMLElement, blocks: DocBlock[], anchor: Anchor): Range | undefined;
//# sourceMappingURL=doc-selection.d.ts.map