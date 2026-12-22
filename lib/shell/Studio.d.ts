/**
 * Centre-column shell. It does not read a chat session: the left-sidebar row
 * opens this panel on its own. The catalog on the left is a tree of at most three
 * levels; the workspace on the right shows one page of the selected node.
 * Config is page state, not work state.
 */
import { type ReactNode } from 'react';
import { type Work } from '../shared/work.js';
import type { StudioApi } from './api.js';
import type { StudioKey } from './locales.js';
import { type ModuleEntries } from './entries.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
export interface StudioProps {
    t: Translate;
    api: StudioApi;
    /** Centre column opened from the left sidebar. */
    host?: 'main';
    /** Measured width override. Tests pass this so the layout does not wait on the viewport. */
    width?: number;
    /** Level-1 entries to draw. Tests pass another table; the build reads `modules.config`. */
    entries?: ModuleEntries;
    /**
     * The document canvas' chat column: the host's own Conversation, mounted for
     * one work by the studio's registered seat. Absent on a host without one.
     */
    renderChat?: (owner: {
        workId: string;
        sessionId: string;
        zh: boolean;
    }) => ReactNode;
}
type StudioInjected = {
    t: Translate;
} & StudioApi & {
    /** Declared child seat for the document chat column. */
    renderSlot?: (key: 'dsh-matrix-studio.doc-chat', owner: {
        workId: string;
        sessionId: string;
        zh: boolean;
    }) => ReactNode;
    /** Level-1 entries to draw. Tests pass another table; the build reads `modules.config`. */
    entries?: ModuleEntries;
};
/** Centre page. The slot passes locale `t` and the remote methods; a session id is not required. */
export declare function StudioMain(injected: StudioInjected): ReactNode;
export declare function Studio({ t, api, host, width, entries, renderChat }: StudioProps): ReactNode;
export interface WorkControls {
    editingId: string | undefined;
    draftTitle: string;
    confirmId: string | undefined;
    onDraftTitle: (value: string) => void;
    onEdit: (work: Work) => void;
    onSaveTitle: () => void;
    onCancelEdit: () => void;
    onAskDelete: (work: Work) => void;
    onConfirmDelete: (id: string) => void;
    onCancelDelete: () => void;
}
export {};
//# sourceMappingURL=Studio.d.ts.map