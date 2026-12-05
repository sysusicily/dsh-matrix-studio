/**
 * The version strip above the body.
 *
 * Adopting an answer and restoring an old version both append a number, so the
 * strip reads as an undo history. Reading an old version is read-only until the
 * user restores it, which keeps "looking at v2" and "current is v2" apart.
 */
import { type ReactNode } from 'react';
import type { AdoptOutcome, VersionSummary } from '../shared/version.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
export interface VersionStripProps {
    t: Translate;
    versions: readonly VersionSummary[];
    /** The version currently shown as the body, if known. */
    current: number | undefined;
    loading: boolean;
    error?: string | undefined;
    /** Which version is being read, when it is not the current one. */
    reading?: number | undefined;
    comparing?: number | undefined;
    onRead: (n: number) => void;
    onRestore: (n: number) => void;
    onCompare: (n: number | undefined) => void;
}
/** Newest first, capped visually; older entries stay reachable by scrolling. */
export declare function VersionStrip({ t, versions, current, loading, error, reading, comparing, onRead, onRestore, onCompare, }: VersionStripProps): ReactNode;
/** One row of the body diff between the read version and the current one. */
export interface DiffRow {
    kind: 'same' | 'added' | 'removed';
    text: string;
}
export declare function VersionDiff({ t, rows }: {
    t: Translate;
    rows: readonly DiffRow[];
}): ReactNode;
/** The adopt control under one assistant answer. */
export declare function AdoptButton({ t, nextVersion, fromVersion, disabled, onAdopt, }: {
    t: Translate;
    nextVersion: number;
    fromVersion: number | undefined;
    disabled: boolean;
    onAdopt: () => void;
}): ReactNode;
/** Result of an adopt or restore, before the page folds it into its work list. */
export type AppliedVersion = AdoptOutcome;
export {};
//# sourceMappingURL=versions.d.ts.map