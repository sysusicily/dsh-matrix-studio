/**
 * The canvas's conversation column, bound to the work's real harness session.
 *
 * It shows the same events the chat panel shows, so the two cannot drift. A
 * turn goes through the host session; the offline form in `canvas.tsx` stays
 * for hosts that have no session service.
 */
import { type ReactNode } from 'react';
import type { MirrorPort } from './mirror-port.js';
import type { Selection } from '../shared/patch.js';
import type { Work } from '../shared/work.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
export interface LiveTalkProps {
    t: Translate;
    work: Work;
    port: MirrorPort;
    /** Prompt text for one turn: brief, then materials, then the instruction. */
    buildPrompt: (instruction: string) => string;
    /** Selected block, shown as an attachment on the outgoing turn. */
    selectionQuote?: string | undefined;
    /** The whole selection, so a block edit can name the block and its revision. */
    selection?: Selection | undefined;
    onClearSelection: () => void;
    /** Number the next adoption would produce, shown on each assistant row. */
    nextVersion?: number | undefined;
    /** Current body version, so the hint can name where it came from. */
    currentVersion?: number | undefined;
    /** Adopt one assistant answer. Absent hides the control. */
    onAdopt?: ((markdown: string) => void) | undefined;
    /**
     * Rebuild a session the work points at but the host no longer has. Absent
     * hides the rebuild button.
     */
    onRebuild?: (() => void) | undefined;
    /** Characters the material will add to this turn; shown before the first send. */
    materialChars?: number | undefined;
    /**
     * Identifies the current material set. A new set needs a fresh confirmation,
     * so agreeing once is not taken as agreeing to later material.
     */
    materialKey?: string | undefined;
    /** Bumped when the topic card asks for the first draft. */
    startSignal?: number | undefined;
    /** Instruction that accompanies the brief on that first turn. */
    startInstruction?: string | undefined;
}
/**
 * Add the selected block to a turn. The model is told which block it is and its
 * revision, so the answer can be applied as a patch rather than a new body.
 */
export declare function withSelection(prompt: string, selection: Selection | undefined): string;
/** One conversation column over a host session. */
export declare function LiveTalk({ t, work, port, buildPrompt, selectionQuote, selection, onClearSelection, nextVersion, currentVersion, onAdopt, onRebuild, materialChars, materialKey, startSignal, startInstruction, }: LiveTalkProps): ReactNode;
export {};
//# sourceMappingURL=live-talk.d.ts.map