import type { Context } from '@deepseek-ai/cordis';
import type { DocDocument, TurnContext } from '../shared/doc.js';
import type { Work } from '../shared/work.js';
import type { DocStore } from './doc-store.js';
/** The source kind stamped on the context this plugin appends. */
export declare const DOC_CONTEXT_KIND = "matrix-studio-doc";
/** The whole-document turn that lets a plain answer become the document. */
export declare function documentTurn(doc: DocDocument, work: Work): TurnContext | undefined;
/**
 * Install the per-turn document context.
 *
 * Only the first step of a turn is contextualized, and only when that step has
 * no document context yet: a tool-result step would otherwise repeat the whole
 * document in every request of one answer, and a turn the canvas already
 * prepared carries its own selection scope.
 *
 * The listener is registered on the plugin's own context, so unloading the
 * plugin removes it; the returned disposer is for callers that are not a fiber.
 * @param ctx - host context.
 * @param docs - the doc store, so the listener can find the work and freeze a turn.
 * @returns a disposer, or undefined when the host has no agent events.
 */
export declare function installDocContext(ctx: Context, docs: DocStore): (() => void) | undefined;
//# sourceMappingURL=doc-context.d.ts.map