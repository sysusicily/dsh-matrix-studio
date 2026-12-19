import type { DocAuthor, DocBlock } from '../../shared/doc.js';
export interface ProjectDocxOptions {
    author?: DocAuthor;
    updatedAt?: string;
    previous?: readonly DocBlock[];
    /** Optional callback to persist extracted embedded images into `DocAssets`. */
    registerImage?: (bytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp') => Promise<string>;
}
/** Project a `.docx` binary into structured `DocBlock[]` for `DocReader` & AI context. */
export declare function projectDocx(bytes: Uint8Array, options?: ProjectDocxOptions): Promise<DocBlock[]>;
//# sourceMappingURL=docx-project.d.ts.map