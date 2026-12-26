import { type MarkdownProposal } from '../shared/markdown-proposal.js';
import { type HostToolDefinition } from './doc-tool.js';
import type { DocStore } from './doc-store.js';
export declare const MARKDOWN_TOOL_NAME: string;
export declare function proposeMarkdownEdit(input: unknown): MarkdownProposal;
export declare function describeMarkdownProposal(proposal: MarkdownProposal & {
    applied?: boolean;
    revision?: number;
}): string;
export declare function createMarkdownToolDefinition(docs?: DocStore): HostToolDefinition;
export declare const MARKDOWN_TOOL_DEFINITION: HostToolDefinition;
//# sourceMappingURL=markdown-tool.d.ts.map