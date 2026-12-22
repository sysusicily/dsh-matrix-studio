import type { DocAuthor, DocBlock } from '../../shared/doc.js';
export interface ProjectPptxOptions {
    author?: DocAuthor;
    updatedAt?: string;
    previous?: DocBlock[];
    registerImage?: (bytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp') => Promise<string>;
}
/** Project `.pptx` bytes into a flat `DocBlock[]` list compatible with `DocReader`. */
export declare function projectPptx(bytes: Uint8Array, options?: ProjectPptxOptions): Promise<DocBlock[]>;
//# sourceMappingURL=pptx-project.d.ts.map