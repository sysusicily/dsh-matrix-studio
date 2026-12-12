import type { CommitResult, DocDocument, DocFormat } from '../../../../shared/doc.js';
import type { Work } from '../../../../shared/work.js';
interface FormatInfo {
    id: DocFormat;
    available: boolean;
    disabledReasonKey: string;
}
/** The host supplies profile-bound storage. Never capture a store in the global registry. */
export interface DocFormatAdapter extends FormatInfo {
    create(work: Work, title: string): Promise<DocDocument>;
    load(workId: string): Promise<DocDocument>;
    save(doc: DocDocument, baseDocRevision: number, opId: string): Promise<CommitResult>;
    export?(doc: DocDocument): Promise<{
        filename: string;
        html: string;
    }>;
}
export declare const docFormats: FormatInfo[];
export declare function docAdapters(store: Omit<DocFormatAdapter, keyof FormatInfo>): Record<DocFormat, DocFormatAdapter>;
export {};
//# sourceMappingURL=adapters.d.ts.map