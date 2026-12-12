/**
 * Turn an assistant's Markdown answer into document bodies.
 *
 * This is the bridge that makes a conversation write into the document: the
 * model answers in Markdown, the host converts it once, and the result is
 * stored as ordinary blocks with the same sanitizing every other write goes
 * through. Degradations are deliberate and fixed:
 *
 * - `#` … `###` become headings; a setext underline does the same.
 * - Bullet and numbered runs become one list block per run.
 * - Fenced code becomes a `code` block, keeping the body and dropping the fence.
 * - A standalone image line becomes a paragraph holding its alt text, because a
 *   remote image would have to be fetched and re-encoded to become an asset.
 * - Anything else that is not blank is a paragraph.
 */
import { BLOCK_BYTES, docId, fits } from './doc.js';
import { validateBody } from './doc-sanitize.js';
const ATX = /^(#{1,6})\s+(.*)$/;
const SETEXT = /^(=+|-{2,})\s*$/;
const BULLET = /^[-*+]\s+(.*)$/;
const ORDERED = /^\d+[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const FENCE = /^```/;
const RULE = /^(?:-{3,}|\*{3,}|_{3,})$/;
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/;
/** Markdown emphasis markers, longest first so `**` wins over `*`. */
const MARKERS = [
    { open: '**', close: '**', type: 'strong' },
    { open: '__', close: '__', type: 'strong' },
    { open: '~~', close: '~~', type: 'strike' },
    { open: '*', close: '*', type: 'em' },
    { open: '_', close: '_', type: 'em' },
];
function pushRun(runs, text, marks) {
    if (text.length === 0)
        return;
    const last = runs.at(-1);
    const same = last !== undefined && 'text' in last && marks.length === last.marks.length
        && marks.every(mark => last.marks.some(other => other.type === mark.type
            && (mark.type !== 'link' || (other.type === 'link' && other.href === mark.href))));
    if (same && last !== undefined && 'text' in last)
        last.text += text;
    else
        runs.push({ text, marks });
}
function safeLink(raw) {
    if (/[\u0000-\u0020\u007f]/.test(raw))
        return undefined;
    try {
        const url = new URL(raw);
        if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:')
            return url.href;
    }
    catch { /* Falls through to plain text. */ }
    return undefined;
}
/**
 * Split one line into runs, keeping the marks a reader would see.
 * Unclosed markers stay as characters rather than eating the rest of the line.
 */
export function inlineRuns(source) {
    const runs = [];
    let index = 0;
    let plain = '';
    const flush = () => { pushRun(runs, plain, []); plain = ''; };
    while (index < source.length) {
        const rest = source.slice(index);
        const link = /^\[([^\][]+)\]\(([^)\s]+)\)/.exec(rest);
        if (link !== null) {
            const href = safeLink(link[2] ?? '');
            if (href !== undefined) {
                flush();
                pushRun(runs, link[1] ?? '', [{ type: 'link', href }]);
                index += link[0].length;
                continue;
            }
        }
        if (rest.startsWith('`')) {
            const end = rest.indexOf('`', 1);
            if (end > 1) {
                flush();
                pushRun(runs, rest.slice(1, end), [{ type: 'code' }]);
                index += end + 1;
                continue;
            }
        }
        const marker = MARKERS.find(item => rest.startsWith(item.open));
        if (marker !== undefined) {
            const end = rest.indexOf(marker.close, marker.open.length);
            const inner = end > marker.open.length ? rest.slice(marker.open.length, end) : '';
            if (inner.length > 0 && !inner.includes('\n')) {
                flush();
                // Nested emphasis is flattened: the outer marker wins, the words stay.
                pushRun(runs, inner, [{ type: marker.type }]);
                index += end + marker.close.length;
                continue;
            }
        }
        plain += source[index];
        index += 1;
    }
    flush();
    return runs;
}
function leafFrom(text) {
    return { id: docId(), runs: inlineRuns(text) };
}
/**
 * Convert one Markdown answer into bodies.
 *
 * Each body is validated as it is produced. A block the sanitizer refuses is
 * dropped and the rest of the answer still lands, because losing one paragraph
 * is better than losing the whole reply to a single oversized line.
 * @param markdown - the assistant's answer, as written.
 * @returns bodies in reading order; empty when the answer had no words.
 */
export function markdownToBodies(markdown) {
    const lines = markdown.replaceAll('\r\n', '\n').split('\n');
    const bodies = [];
    let paragraph = [];
    let quote = [];
    let list;
    let fence = false;
    let code = [];
    /** Keep one body only when it is storable, so one bad block cannot void the answer. */
    const push = (body) => {
        if (bodies.length >= 500)
            return;
        try {
            if (!fits(JSON.stringify(body), BLOCK_BYTES))
                return;
            bodies.push(validateBody(body));
        }
        catch {
            // Dropped: an unsanitizable block contributes nothing, not an error.
        }
    };
    const flushParagraph = () => {
        const text = paragraph.join('\n').trim();
        paragraph = [];
        if (text.length > 0)
            push({ kind: 'paragraph', leaf: leafFrom(text) });
    };
    const flushQuote = () => {
        const text = quote.join('\n').trim();
        quote = [];
        if (text.length > 0)
            push({ kind: 'quote', leaf: leafFrom(text) });
    };
    const flushList = () => {
        const current = list;
        list = undefined;
        if (current !== undefined && current.items.length > 0) {
            push({ kind: 'list', ordered: current.ordered, items: current.items.map(leafFrom) });
        }
    };
    const flushCode = () => {
        const text = code.join('\n').replace(/^\n+|\n+$/g, '');
        code = [];
        if (text.length > 0)
            push({ kind: 'code', leaf: { id: docId(), runs: [{ text, marks: [] }] } });
    };
    const flushAll = () => { flushParagraph(); flushQuote(); flushList(); };
    for (const line of lines) {
        if (fence) {
            if (FENCE.test(line.trim())) {
                fence = false;
                flushCode();
            }
            else
                code.push(line);
            continue;
        }
        const trimmed = line.trim();
        if (FENCE.test(trimmed) && !trimmed.startsWith('```doc-edit-v1')) {
            flushAll();
            fence = true;
            continue;
        }
        if (trimmed.length === 0) {
            flushAll();
            continue;
        }
        if (RULE.test(trimmed)) {
            flushAll();
            push({ kind: 'hr' });
            continue;
        }
        const atx = ATX.exec(trimmed);
        if (atx !== null) {
            flushAll();
            const text = (atx[2] ?? '').trim();
            const size = atx[1]?.length ?? 1;
            if (text.length > 0) {
                push({ kind: 'heading', level: size <= 1 ? 1 : size === 2 ? 2 : 3, leaf: leafFrom(text) });
            }
            continue;
        }
        // A setext underline promotes the paragraph just read.
        if (SETEXT.test(trimmed) && paragraph.length > 0 && quote.length === 0 && list === undefined) {
            const text = paragraph.join('\n').trim();
            paragraph = [];
            if (text.length > 0) {
                push({ kind: 'heading', level: trimmed.startsWith('=') ? 1 : 2, leaf: leafFrom(text) });
            }
            continue;
        }
        const image = IMAGE_LINE.exec(trimmed);
        if (image !== null) {
            flushAll();
            const alt = (image[1] ?? '').trim();
            if (alt.length > 0)
                push({ kind: 'paragraph', leaf: leafFrom(alt) });
            continue;
        }
        const quoted = QUOTE.exec(trimmed);
        if (quoted !== null) {
            flushParagraph();
            flushList();
            quote.push(quoted[1] ?? '');
            continue;
        }
        const bullet = BULLET.exec(trimmed);
        const numbered = bullet === null ? ORDERED.exec(trimmed) : null;
        const item = bullet?.[1] ?? numbered?.[1];
        if (item !== undefined) {
            flushParagraph();
            flushQuote();
            const ordered = numbered !== null;
            if (list === undefined || list.ordered !== ordered) {
                flushList();
                list = { ordered, items: [] };
            }
            list.items.push(item.trim());
            continue;
        }
        flushList();
        flushQuote();
        paragraph.push(trimmed);
    }
    flushAll();
    if (fence)
        flushCode();
    return bodies;
}
//# sourceMappingURL=doc-markdown.js.map