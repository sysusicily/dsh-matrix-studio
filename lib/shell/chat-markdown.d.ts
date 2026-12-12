/**
 * The conversation, read as a document rather than as source text.
 *
 * Model answers arrive as Markdown, and tool results often arrive as long
 * JSON. Drawn raw, both turn one reply into a wall of asterisks and braces.
 * This renderer keeps the meaning and drops the noise:
 *
 * - headings, lists, quotes and rules get their own element;
 * - `**bold**`, `*italic*`, `` `code` `` and `[label](url)` become real marks;
 * - a fenced block, or a paragraph that is plainly a JSON payload, is folded
 *   behind a one-line summary once it is long enough to bury the answer.
 *
 * Every child is a React node built from text; no HTML string is ever trusted,
 * so a payload echoed by a model cannot become markup.
 */
import type { ReactNode } from 'react';
export type ChatList = {
    kind: 'list';
    ordered: boolean;
    items: {
        depth: number;
        text: string;
    }[];
};
export type ChatBlock = {
    kind: 'paragraph';
    text: string;
} | {
    kind: 'heading';
    level: number;
    text: string;
} | ChatList | {
    kind: 'quote';
    text: string;
} | {
    kind: 'code';
    lang: string;
    text: string;
} | {
    kind: 'rule';
};
/**
 * Split one answer into display blocks. Unknown shapes stay paragraphs, so no
 * words are ever lost to a construct the parser does not recognise.
 */
export declare function parseChatBlocks(source: string): ChatBlock[];
/**
 * Render one inline run as React nodes. Unclosed markers stay literal, which
 * is what makes a message that merely mentions `*` still readable.
 */
export declare function inlineNodes(source: string, prefix: string): ReactNode[];
/** One answer as rich text. Safe for any string a session window carries. */
export declare function ChatMarkdown({ text }: {
    text: string;
}): ReactNode;
//# sourceMappingURL=chat-markdown.d.ts.map