/**
 * The topic card and the text it puts in front of a model turn.
 * Assembling the brief prompt is a pure function so the same wording is used
 * by the page, the tests, and any later caller.
 */
import { type ReactNode } from 'react';
import { type Brief, type BriefInput, type SourceRef } from '../shared/work.js';
import type { MaterialExcerpt, MaterialRequest } from '../shared/material.js';
import type { StudioKey } from './locales.js';
type Translate = (key: StudioKey, params?: Record<string, unknown>) => string;
/** What an empty optional field means to the model. These are never stored. */
export declare const BRIEF_DEFAULTS: {
    readonly requirements: "信息清楚、语气平实";
    readonly audience: "对该话题有兴趣的普通读者";
    readonly tone: "克制可信";
    readonly length: "1000–1500 字";
};
/** Preset choices the card offers. A free value typed elsewhere still works. */
export declare const TONE_OPTIONS: readonly ["克制可信", "温和亲切", "直接犀利", "轻松有趣"];
export declare const LENGTH_OPTIONS: readonly ["800–1000 字", "1000–1500 字", "1500–2200 字"];
export interface BriefPromptOptions {
    /** The user's instruction for this round. Empty for the first turn. */
    instruction?: string;
}
/**
 * The first content block of every pipeline turn: the brief, with defaults
 * filled in for blank fields, followed by this round's instruction.
 */
export declare function briefPrompt(brief: Brief | undefined, options?: BriefPromptOptions): string;
/**
 * The complete turn text: brief, then each material, then the instruction.
 *
 * Order is fixed so the model reads the material as reference rather than as an
 * instruction, and so repeated turns reuse the same prefix. A material trimmed
 * to fit the budget is labelled 节选 so the model knows it is incomplete.
 */
export declare function turnPrompt(input: {
    brief: Brief | undefined;
    materials?: readonly MaterialExcerpt[] | undefined;
    instruction?: string | undefined;
}): string;
export interface BriefCardProps {
    t: Translate;
    brief: Brief | undefined;
    /** True once the work has body blocks; the card collapses to one line. */
    collapsed: boolean;
    saving: boolean;
    error?: string | undefined;
    onSave: (brief: BriefInput) => void;
    /** Save the typed topic card and hand it to the assistant for the first turn. */
    onStart: (brief: BriefInput) => void;
    onExpand: () => void;
    /** Material references already attached to this work. */
    sources?: readonly SourceRef[] | undefined;
    /** Add one material. Absent hides the material controls. */
    onAddMaterial?: ((request: MaterialRequest) => void) | undefined;
    onRemoveMaterial?: ((materialId: string) => void) | undefined;
    /** Estimated characters this work would send. */
    estimateChars?: number | undefined;
    /** Set while a material is being fetched. */
    addingMaterial?: boolean;
    materialError?: string | undefined;
}
/** The topic card. Only the topic blocks the start button. */
export declare function BriefCard({ t, brief, collapsed, saving, error, onSave, onStart, onExpand, sources, onAddMaterial, onRemoveMaterial, estimateChars, addingMaterial, materialError, }: BriefCardProps): ReactNode;
export {};
//# sourceMappingURL=brief.d.ts.map