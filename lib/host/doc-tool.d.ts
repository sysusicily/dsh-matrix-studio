/**
 * The tool the model calls to write into an **HTML** document.
 *
 * One tool per document format, so a conversation asks for the shape that
 * format can actually hold and several formats can be registered side by side
 * without one shadowing another. {@link HTML_TOOL_NAME} is this format's name;
 * `docToolName('docx')` will be a different one, and its definition will say
 * what Word can hold rather than sharing this one's HTML vocabulary.
 *
 * It only proposes. Nothing here reads the store or writes a block: the
 * proposal names a request id the host froze before the turn, and the canvas
 * applies it through `applyDocPatch` / `adoptDoc`, where the revision and the
 * frozen scope are checked again.
 *
 * The definition is written out by hand instead of with the host's
 * `defineTool` helper. This package does not depend on `@deepseek-ai/dsh-tools`,
 * and the registry only requires `name`, `description`, `parameters`, and an
 * `output` that can render one value — the shape below.
 */
import { type Proposal } from '../shared/doc.js';
import type { DocStore } from './doc-store.js';
/** The model-facing name of the HTML document tool. */
export declare const HTML_TOOL_NAME = "matrix_studio_edit_doc";
/** Why a proposal could not be produced, in words the model can act on. */
export declare class DocProposalError extends Error {
    readonly code = "DOC_PROPOSAL_INVALID";
}
/**
 * The subset of a host tool definition this package registers. The host
 * validates the real contract; this type keeps the literal below honest
 * without pulling the tool package into the dependency graph.
 */
export interface HostToolDefinition {
    name: string;
    description: string;
    environment?: 'bound' | 'explicit' | 'independent';
    parameters: Record<string, unknown>;
    output: {
        schema: Record<string, unknown>;
        render(args: unknown, value: unknown): {
            type: 'text';
            text: string;
        }[];
        presentationMeta?(args: unknown, value: unknown): unknown;
    };
    execute(args: unknown, exec: unknown): Promise<unknown>;
}
/**
 * The HTML the model may write.
 *
 * This is the whole standard content vocabulary, not the block editor's subset.
 * Blocks, headings, lists, tables, quotes and images get per-block revisions and
 * character-anchored edits; anything else — a definition list, a `<details>`, a
 * `<mark>`, a set of form controls — is stored whole as one sanitized fragment,
 * so the author's markup survives instead of being flattened to text. What is
 * refused is only what executes or embeds: scripts, stylesheets, frames, plugin
 * hosts, media players, and event-handler or `javascript:` attributes.
 */
export declare const HTML_VOCABULARY: string;
export declare function proposeDocEdit(input: unknown): Proposal;
/** One rendered line per proposal, so the transcript reads like an answer. */
export declare function describeProposal(proposal: Proposal & {
    applied?: boolean;
    revision?: number;
    content?: string;
}): string;
/**
 * Build the tool definition for an HTML document conversation.
 * When `docs` is supplied, `execute()` validates, imports images, and commits
 * directly in `DocStore` (`author: 'agent'`), returning actionable errors in
 * the same turn so the model can self-repair.
 */
export declare function createDocToolDefinition(docs?: DocStore): HostToolDefinition;
export declare const DOC_TOOL_DEFINITION: HostToolDefinition;
//# sourceMappingURL=doc-tool.d.ts.map