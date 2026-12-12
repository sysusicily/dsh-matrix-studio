import React from 'react';
import { type Anchor, type DocBlock, type DocDocument, type ImageRef } from '../shared/doc.js';
import type { StudioApi } from './api.js';
interface Props {
    document: DocDocument;
    onChange: (blocks: DocBlock[]) => void;
    onAppend: (ranges: Anchor[], images: ImageRef[]) => void;
    ranges: Anchor[];
    images: ImageRef[];
    api: Pick<StudioApi, 'importDocImage' | 'getDocThumbnail'> & Partial<Pick<StudioApi, 'getDocAsset'>>;
    zh: boolean;
    zoom: number;
    autoFocus: boolean;
    onSave: () => void;
    onUndo: () => void;
    onRedo: () => void;
    readOnly: boolean;
}
export interface DocPaperHandle {
    focus(): void;
    reveal(id: string): void;
    flush(): void;
}
export declare const DocPaper: React.ForwardRefExoticComponent<Props & React.RefAttributes<DocPaperHandle>>;
export {};
//# sourceMappingURL=doc-paper.d.ts.map