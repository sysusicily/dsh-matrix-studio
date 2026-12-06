/**
 * Creation canvas. The note is a pure rendering of the work's blocks.
 * A patch stays beside its block until the user accepts or rejects it.
 */
import { type ReactNode } from 'react';
import { type AcceptOutcome, type Selection, type TurnResult } from '../shared/patch.js';
import type { Patch, Work } from '../shared/work.js';
import type { MirrorPort } from './mirror-port.js';
import type { ArticleTheme } from '../shared/article.js';
import type { VersionSummary } from '../shared/version.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
export interface PublishControls {
    account?: string;
    notice?: string;
    blocked?: 'logged-out' | 'captcha' | 'not-installed';
    onFill: () => void;
    onSubmit: () => void;
    onOpenConfig: () => void;
}
export interface CoverUpload {
    filename: string;
    mime: string;
    base64: string;
}
export interface WxDraftControls {
    available: boolean;
    notice?: string;
    /** Channel default, shown as the placeholder when this article has no link of its own. */
    defaultSourceUrl?: string;
    /** Summary shown before the body; editable here and sent with the write. */
    digest?: string | undefined;
    /** The body version the user is about to confirm. Sent with the write. */
    version?: number | undefined;
    /** Set when another version appeared after the user last confirmed. */
    staleVersion?: boolean;
    /** Draft defaults for this account, so the gate can show and adjust them. */
    author?: string | undefined;
    openComment?: boolean | undefined;
    fansOnlyComment?: boolean | undefined;
    /** Overrides typed at the gate; absent leaves the channel default in force. */
    onSettings?: ((settings: {
        author: string;
        openComment: boolean;
        fansOnlyComment: boolean;
    }) => void) | undefined;
    onOpenConfig: () => void;
    onWrite: (cover: CoverUpload, sourceUrl: string, confirmedVersion: number | undefined, settings: {
        author: string;
        openComment: boolean;
        fansOnlyComment: boolean;
        digest: string;
    }) => void;
    /** This account has no current style probe. The write stays available. */
    styleUnverified?: boolean;
    /** Read the draft that is already in the box. Does not write another. */
    onRecheck?: () => void;
}
/** The sentence after a write: clean, not yet checked, or checked and different. */
export declare function DraftReceipt({ t, work, onRecheck, }: {
    t: Translate;
    work: Work;
    onRecheck?: () => void;
}): ReactNode;
export declare function CreationCanvas({ t, work, title, actions, completeTurn, onAccept, publish, wxDraft, mirror, buildPrompt, versions, versionsLoading, versionsError, currentVersion, readingVersion, comparingVersion, onReadVersion, onRestoreVersion, onCompareVersion, onAdopt, onRebuildSession, reading, diff, materialChars, materialKey, previewTheme, linksKept, brief, startSignal, startInstruction, }: {
    t: Translate;
    work: Work;
    title: string;
    actions: ReactNode;
    completeTurn: (workId: string, text: string, selection: Selection | undefined) => Promise<TurnResult>;
    onAccept: (patch: Patch) => Promise<AcceptOutcome>;
    publish?: PublishControls;
    wxDraft?: WxDraftControls;
    /** Present only when the host has a session service. Absent keeps the offline form. */
    mirror?: MirrorPort | undefined;
    /** Prompt text for one turn, brief first. Absent falls back to the raw instruction. */
    buildPrompt?: ((instruction: string) => string) | undefined;
    /** Stored versions, newest first. Empty hides the strip. */
    versions?: readonly VersionSummary[];
    versionsLoading?: boolean;
    versionsError?: string | undefined;
    /** Body version currently shown. */
    currentVersion?: number | undefined;
    /** Version being read when it is not the current one. */
    readingVersion?: number | undefined;
    comparingVersion?: number | undefined;
    onReadVersion?: ((n: number) => void) | undefined;
    onRestoreVersion?: ((n: number) => void) | undefined;
    onCompareVersion?: ((n: number | undefined) => void) | undefined;
    /** Adopt one assistant answer. Absent hides the control. */
    onAdopt?: ((markdown: string) => void) | undefined;
    /** Rebuild a session the work points at but the host no longer has. */
    onRebuildSession?: (() => void) | undefined;
    /** Blocks of the version being read, or undefined while the current body is shown. */
    reading?: readonly {
        id: string;
        kind: string;
        revision: number;
        text: string;
    }[] | undefined;
    /** Rows of the two-version comparison, or undefined when not comparing. */
    diff?: readonly {
        kind: 'same' | 'added' | 'removed';
        text: string;
    }[] | undefined;
    /** Characters the material adds to this turn; the canvas asks once before the first send. */
    materialChars?: number | undefined;
    /** Identifies the current material set, so a change asks again. */
    materialKey?: string | undefined;
    /** Theme the draft write will use. The frame scale does not change this. */
    previewTheme?: ArticleTheme;
    /** False when this account's probe showed that links do not survive. */
    linksKept?: boolean;
    /** The topic card shown above the sheet, in the same column. */
    brief?: ReactNode;
    /**
     * Bumped by the topic card's “start writing”. The live column sends the brief
     * on the first value it sees; the offline form prefills the composer.
     */
    startSignal?: number | undefined;
    /** Instruction paired with the brief on that first turn. */
    startInstruction?: string | undefined;
}): ReactNode;
export {};
//# sourceMappingURL=canvas.d.ts.map