/**
 * Centre-column shell. It does not read a chat session: the left-sidebar row
 * opens this panel on its own. The catalog on the left is a tree of at most three
 * levels; the workspace on the right shows one page of the selected node.
 * Config is page state, not work state.
 */
import { type ReactNode } from 'react';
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
}
type StudioInjected = {
    t: Translate;
} & StudioApi;
/** Centre page. The slot passes locale `t` and the remote methods; a session id is not required. */
export declare function StudioMain({ t, listWorks, createWork, ensureSession, addEvidence, saveBrief, adoptVersion, listVersions, getVersion, copyWork, cachedToolStatus, restoreVersion, addMaterial, removeMaterial, listMaterials, resolveLink, toolStatus, renameWork, deleteWork, acceptPatch, completeTurn, callAdapter, }: StudioInjected): ReactNode;
export declare function Studio({ t, api, host, width, entries }: StudioProps): ReactNode;
export {};
//# sourceMappingURL=Studio.d.ts.map