/**
 * Split one assistant Markdown answer into blocks, and render blocks back to
 * Markdown for a version comparison.
 *
 * Degradations are deliberate and fixed:
 * - ATX and setext headings become `heading`.
 * - Block quotes become `quote`.
 * - Each list item becomes its own `list` block, keeping its marker.
 * - A fenced code block becomes a paragraph (WeChat does not highlight code).
 * - A standalone image becomes `image` with its alt text as the caption.
 * - The first short line, with no sentence punctuation, becomes `title`.
 */
import { parseInline, renderInline } from './inline-runs.js';
import { createBlock } from './work.js';
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/;
const ATX = /^(#{1,6})\s+(.*)$/;
const SETEXT = /^(=+|-{2,})\s*$/;
const BULLET = /^[-*+]\s+(.*)$/;
const ORDERED = /^\d+[.)]\s+(.*)$/;
const FENCE = /^```/;
const QUOTE = /^>\s?(.*)$/;
const TITLE_MAX = 64;
/** A text block with marks split out. Title and image blocks stay plain. */
function marked(id, kind, source) {
    const inline = parseInline(source);
    const block = createBlock(id, kind, inline.text);
    return inline.runs === undefined ? block : { ...block, runs: inline.runs };
}
function isTitleLike(line) {
    const text = line.trim();
    if (text.length === 0 || [...text].length > TITLE_MAX)
        return false;
    // A sentence ends; a heading does not.
    return !/[。．.！!？?；;：:，,]$/.test(text);
}
/**
 * Split Markdown into blocks. The result is a plain list; nothing is written
 * until the caller decides to adopt it.
 */
export function markdownToBlocks(markdown, options = {}) {
    const prefix = options.idPrefix ?? 'b';
    const lines = markdown.replaceAll('\r\n', '\n').split('\n');
    const blocks = [];
    let index = 0;
    const nextId = () => `${prefix}${index++}`;
    let skipTitlePromotion = options.keepTitle === true;
    let paragraph = [];
    let list = [];
    let quote = [];
    let inFence = false;
    let fenceBody = [];
    const flushParagraph = () => {
        const text = paragraph.join('\n').trim();
        paragraph = [];
        if (text.length === 0)
            return;
        const inline = parseInline(text);
        // A first line that already has bold, italic, or a link is body text.
        // Promoting it to a title would drop those marks.
        if (!skipTitlePromotion && blocks.length === 0 && inline.runs === undefined && isTitleLike(text) && !text.includes('\n')) {
            blocks.push(createBlock(nextId(), 'title', inline.text));
            skipTitlePromotion = true;
            return;
        }
        blocks.push(marked(nextId(), 'paragraph', text));
    };
    const flushList = () => {
        if (list.length === 0)
            return;
        const items = list;
        list = [];
        // One block per item, each carrying its own marker, so the serializer can
        // keep the numbers a reader saw.
        items.forEach((item, position) => {
            const marker = item.ordered ? `${position + 1}. ` : '- ';
            blocks.push(marked(nextId(), 'list', `${marker}${item.text}`));
        });
    };
    const flushQuote = () => {
        const text = quote.join('\n').trim();
        quote = [];
        if (text.length > 0)
            blocks.push(marked(nextId(), 'quote', text));
    };
    const flushFence = () => {
        const text = fenceBody.join('\n').trim();
        fenceBody = [];
        if (text.length === 0)
            return;
        // WeChat renders no code highlighting; keep the words, drop the fence.
        // Markers inside a fence stay characters, so a code sample is not restyled.
        blocks.push(createBlock(nextId(), 'paragraph', text));
    };
    for (let cursor = 0; cursor < lines.length; cursor += 1) {
        const line = lines[cursor] ?? '';
        if (inFence) {
            if (FENCE.test(line.trim())) {
                inFence = false;
                flushFence();
            }
            else
                fenceBody.push(line);
            continue;
        }
        if (FENCE.test(line.trim())) {
            flushParagraph();
            flushList();
            flushQuote();
            inFence = true;
            continue;
        }
        const atx = ATX.exec(line);
        if (atx !== null) {
            flushParagraph();
            flushList();
            flushQuote();
            const text = (atx[2] ?? '').trim();
            if (text.length > 0) {
                if (!skipTitlePromotion && blocks.length === 0 && atx[1]?.length === 1) {
                    blocks.push(createBlock(nextId(), 'title', parseInline(text).text));
                    skipTitlePromotion = true;
                }
                else {
                    blocks.push(marked(nextId(), 'heading', text));
                }
            }
            continue;
        }
        // A setext underline turns the paragraph just read into a heading.
        if (SETEXT.test(line) && paragraph.length > 0 && list.length === 0 && quote.length === 0) {
            const text = paragraph.join('\n').trim();
            paragraph = [];
            if (text.length > 0) {
                const kind = blocks.length === 0 && !skipTitlePromotion ? 'title' : 'heading';
                blocks.push(kind === 'title' ? createBlock(nextId(), 'title', parseInline(text).text) : marked(nextId(), 'heading', text));
                skipTitlePromotion = true;
            }
            continue;
        }
        const image = IMAGE_LINE.exec(line.trim());
        if (image !== null) {
            flushParagraph();
            flushList();
            flushQuote();
            // The alt text is the caption; the URL is where the image points.
            blocks.push(createBlock(nextId(), 'image', (image[1] ?? '').trim(), image[2] ?? ''));
            continue;
        }
        const quoted = QUOTE.exec(line);
        if (quoted !== null) {
            flushParagraph();
            flushList();
            quote.push(quoted[1] ?? '');
            continue;
        }
        const bullet = BULLET.exec(line) ?? ORDERED.exec(line);
        if (bullet !== null) {
            flushParagraph();
            flushQuote();
            list.push({ ordered: ORDERED.test(line), text: (bullet[1] ?? '').trim() });
            continue;
        }
        if (line.trim().length === 0) {
            flushParagraph();
            flushList();
            flushQuote();
            continue;
        }
        flushList();
        flushQuote();
        paragraph.push(line);
    }
    // Unterminated constructs still become blocks; losing text is worse than a
    // slightly odd block boundary.
    flushParagraph();
    flushList();
    flushQuote();
    if (fenceBody.length > 0)
        flushFence();
    return blocks;
}
/** Render blocks back to Markdown, for comparison and version diffs. */
export function blocksToMarkdown(blocks) {
    const parts = [];
    for (const block of blocks) {
        const text = renderInline(block.runs, block.text).trim();
        switch (block.kind) {
            case 'title':
                parts.push(`# ${text}`);
                break;
            case 'heading':
                parts.push(`## ${text}`);
                break;
            case 'quote':
                parts.push(`> ${text.replaceAll('\n', '\n> ')}`);
                break;
            case 'list':
                parts.push(text);
                break;
            case 'image':
                parts.push(`![${block.text.trim()}](${block.ref ?? ''})`);
                break;
            case 'paragraph':
                parts.push(text);
                break;
            default: break;
        }
    }
    return parts.filter(part => part.length > 0).join('\n\n');
}
/** Compare two versions by body text, keeping order. */
export function diffBlocks(before, after) {
    const beforeLines = before.filter(block => block.kind !== 'title').map(block => block.text.trim());
    const afterLines = after.filter(block => block.kind !== 'title').map(block => block.text.trim());
    const remaining = [...afterLines];
    const out = [];
    for (const text of beforeLines) {
        const at = remaining.indexOf(text);
        if (at >= 0) {
            remaining.splice(at, 1);
            out.push({ kind: 'same', text });
        }
        else {
            out.push({ kind: 'removed', text });
        }
    }
    for (const text of remaining)
        out.push({ kind: 'added', text });
    return out;
}
//# sourceMappingURL=markdown-blocks.js.map