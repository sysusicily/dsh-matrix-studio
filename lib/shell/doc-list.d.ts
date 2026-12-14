import { type ReactNode } from 'react';
import { type Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
import type { WorkControls } from './Studio.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey) => string;
export declare function NewDocDialog({ t, api, works, onCancel, onCreated }: {
    t: Translate;
    api: StudioApi;
    works: Work[];
    onCancel: () => void;
    onCreated: (work: Work) => void;
}): ReactNode;
export declare function OpenDocDialog({ t, api, works, onCancel, onOpened }: {
    t: Translate;
    api: StudioApi;
    works: Work[];
    onCancel: () => void;
    onOpened: (work: Work) => void;
}): ReactNode;
export declare function DocList({ t, works, controls, canvas, loading, failed, notice, selectedId, status, onOpen, onCopy, onReload }: {
    t: Translate;
    works: Work[];
    controls: WorkControls;
    canvas: boolean;
    loading: boolean;
    failed: boolean;
    notice?: string;
    selectedId?: string;
    status: (work: Work) => string;
    onOpen: (id: string) => void;
    onCopy: (id: string) => Promise<void>;
    onReload: () => void;
}): ReactNode;
export {};
//# sourceMappingURL=doc-list.d.ts.map