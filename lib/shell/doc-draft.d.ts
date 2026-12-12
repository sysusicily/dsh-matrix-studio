import { type CommitResult, type DocBlock, type DocDocument } from '../shared/doc.js';
import type { StudioApi } from './api.js';
export declare function committed(result: CommitResult): DocDocument;
export declare class DocDraft {
    private api;
    private notify;
    saved: DocDocument;
    current: DocDocument;
    private timer?;
    private running?;
    private pending?;
    readonly undo: number[];
    readonly redo: number[];
    error: string;
    constructor(doc: DocDocument, api: StudioApi, notify: () => void);
    get dirty(): boolean;
    change(blocks: DocBlock[]): void;
    reset(doc: DocDocument): void;
    remember(next: DocDocument): void;
    private request;
    private drain;
    flush(): Promise<DocDocument>;
}
//# sourceMappingURL=doc-draft.d.ts.map