import type { Document as XmlDocument } from '@xmldom/xmldom';
import type { DocAuthor, DocBlock } from '../../shared/doc.js';
export interface ProjectPptxOptions {
    author?: DocAuthor;
    updatedAt?: string;
    previous?: DocBlock[];
    registerImage?: (bytes: Uint8Array, mime: 'image/png' | 'image/jpeg' | 'image/webp') => Promise<string>;
    /** Shared XML DOM cache populated during editing/gating to avoid re-parsing slides. */
    domCache?: Map<string, XmlDocument>;
    /** When set on local edits with `previous`, only re-project these slideIds and reuse unchanged slides verbatim. */
    dirtySlideIds?: ReadonlySet<string>;
}
/** Project `.pptx` bytes or already-unpacked `parts` into a flat `DocBlock[]` list compatible with `DocReader`. */
export declare function projectPptx(source: Uint8Array | Record<string, Uint8Array>, options?: ProjectPptxOptions): Promise<DocBlock[]>;
//# sourceMappingURL=pptx-project.d.ts.map