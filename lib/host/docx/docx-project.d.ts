import type { Document as XmlDocument } from '@xmldom/xmldom';
import type { DocAuthor, DocBlock } from '../../shared/doc.js';
export interface ProjectDocxOptions {
    author?: DocAuthor;
    updatedAt?: string;
    previous?: readonly DocBlock[];
    /** Optional callback to persist extracted embedded images into `DocAssets`. */
    registerImage?: (bytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp') => Promise<string>;
    /** Pre-parsed `word/document.xml` DOM (with `w14:paraId` already ensured) to avoid re-parsing. */
    xmlDoc?: XmlDocument;
}
/** Project a `.docx` binary or already-unpacked `parts` into structured `DocBlock[]` for `DocReader` & AI context. */
export declare function projectDocx(source: Uint8Array | Record<string, Uint8Array>, options?: ProjectDocxOptions): Promise<DocBlock[]>;
//# sourceMappingURL=docx-project.d.ts.map