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
import { BLOCK_BYTES, docId, fits, leafText } from './doc.js';
import { validateBody } from './doc-sanitize.js';
const ATX = /^(#{1,6})\s+(.*)$/;
const SETEXT = /^(=+|-{2,})\s*$/;
const BULLET = /^[-*+]\s+(.*)$/;
const ORDERED = /^\d+[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const FENCE = /^```/;
const RULE = /^(?:-{3,}|\*{3,}|_{3,})$/;
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/;
const ASSET_SRC = /^asset:([a-f0-9]{64})$/i;
const TABLE_SEP = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;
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
function splitTableRow(line) {
    let trimmed = line.trim();
    if (trimmed.startsWith('|'))
        trimmed = trimmed.slice(1);
    if (trimmed.endsWith('|') && !trimmed.endsWith('\\|'))
        trimmed = trimmed.slice(0, -1);
    const cells = [];
    let current = '';
    for (let i = 0; i < trimmed.length; i++) {
        const ch = trimmed[i];
        if (ch === '\\' && i + 1 < trimmed.length && trimmed[i + 1] === '|') {
            current += '|';
            i++;
            continue;
        }
        if (ch === '|') {
            cells.push(current.trim());
            current = '';
            continue;
        }
        current += ch;
    }
    cells.push(current.trim());
    return cells;
}
function isTableRow(line) {
    const trimmed = line.trim();
    return trimmed.includes('|') && trimmed.length >= 3;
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
    const lines = markdown.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').split('\n');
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
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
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
            const size = Math.min(6, Math.max(1, atx[1]?.length ?? 1));
            if (text.length > 0) {
                push({ kind: 'heading', level: size, leaf: leafFrom(text) });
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
        // GFM pipe table: header line followed by separator line (`| --- | --- |`).
        const nextTrimmed = lines[i + 1]?.trim() ?? '';
        if (isTableRow(trimmed) && TABLE_SEP.test(nextTrimmed)) {
            const headerCells = splitTableRow(trimmed);
            const sepCells = splitTableRow(nextTrimmed);
            if (headerCells.length >= 2 && sepCells.length >= 2) {
                flushAll();
                const colCount = headerCells.length;
                const normalizeRow = (cells) => {
                    const out = cells.slice(0, colCount);
                    while (out.length < colCount)
                        out.push('');
                    return out.map(leafFrom);
                };
                const rows = [normalizeRow(headerCells)];
                i += 1; // consume separator line
                while (i + 1 < lines.length) {
                    const rowLine = lines[i + 1].trim();
                    if (!rowLine || !isTableRow(rowLine) || ATX.test(rowLine) || FENCE.test(rowLine))
                        break;
                    rows.push(normalizeRow(splitTableRow(rowLine)));
                    i += 1;
                }
                push({ kind: 'table', headers: true, rows });
                continue;
            }
        }
        const image = IMAGE_LINE.exec(trimmed);
        if (image !== null) {
            flushAll();
            const alt = (image[1] ?? '').trim();
            const src = (image[2] ?? '').trim();
            const assetMatch = ASSET_SRC.exec(src);
            if (assetMatch) {
                push({ kind: 'image', assetId: assetMatch[1].toLowerCase(), alt, caption: leafFrom('') });
            }
            else if (alt.length > 0) {
                push({ kind: 'paragraph', leaf: leafFrom(alt) });
            }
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
function escapeTableCell(text) {
    return text.replaceAll('|', '\\|').replaceAll('\n', ' ');
}
/** Serialize inline runs back to clean Markdown syntax. */
export function runsToMarkdown(runs) {
    return runs.map(run => {
        if ('break' in run)
            return '  \n';
        let out = run.text;
        if (!out)
            return '';
        const hasCode = run.marks.some(m => m.type === 'code');
        if (hasCode) {
            const fence = out.includes('`') ? '``' : '`';
            out = `${fence}${out}${fence}`;
        }
        for (const mark of run.marks) {
            if (mark.type === 'strong')
                out = `**${out}**`;
            else if (mark.type === 'em')
                out = `*${out}*`;
            else if (mark.type === 'strike')
                out = `~~${out}~~`;
            else if (mark.type === 'link')
                out = `[${out}](${mark.href})`;
        }
        return out;
    }).join('');
}
/** Serialize document bodies/blocks into standard Markdown text. */
export function bodiesToMarkdown(blocks, resolveImage) {
    const parts = [];
    for (const body of blocks) {
        switch (body.kind) {
            case 'heading': {
                const text = runsToMarkdown(body.leaf.runs).trim();
                parts.push(`${'#'.repeat(body.level)} ${text}`);
                break;
            }
            case 'paragraph': {
                const text = runsToMarkdown(body.leaf.runs);
                if (text.trim().length > 0 || blocks.length === 1)
                    parts.push(text);
                break;
            }
            case 'quote': {
                const text = runsToMarkdown(body.leaf.runs);
                parts.push(text.split('\n').map(line => `> ${line}`).join('\n'));
                break;
            }
            case 'code': {
                const code = leafText(body.leaf);
                const fence = code.includes('```') ? '````' : '```';
                parts.push(`${fence}\n${code}\n${fence}`);
                break;
            }
            case 'list': {
                const lines = body.items.map((item, idx) => `${body.ordered ? `${idx + 1}.` : '-'} ${runsToMarkdown(item.runs)}`);
                parts.push(lines.join('\n'));
                break;
            }
            case 'table': {
                if (body.rows.length === 0)
                    break;
                const colCount = Math.max(1, ...body.rows.map(r => r.length));
                const formatRow = (row) => {
                    const cells = [];
                    for (let c = 0; c < colCount; c++) {
                        const cell = row[c];
                        cells.push(cell ? escapeTableCell(runsToMarkdown(cell.runs)) : '');
                    }
                    return `| ${cells.join(' | ')} |`;
                };
                const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
                if (body.headers) {
                    const [head, ...rest] = body.rows;
                    parts.push([formatRow(head), sep, ...rest.map(formatRow)].join('\n'));
                }
                else {
                    const emptyHead = `| ${Array.from({ length: colCount }, () => '').join(' | ')} |`;
                    parts.push([emptyHead, sep, ...body.rows.map(formatRow)].join('\n'));
                }
                break;
            }
            case 'image': {
                const src = resolveImage ? resolveImage(body.assetId) : `asset:${body.assetId}`;
                const alt = body.alt.replaceAll(']', '\\]');
                const cap = runsToMarkdown(body.caption.runs).trim();
                parts.push(cap ? `![${alt}](${src})\n*${cap}*` : `![${alt}](${src})`);
                break;
            }
            case 'hr':
                parts.push('---');
                break;
            case 'html':
                parts.push(body.html);
                break;
            case 'opaque':
                parts.push(`<!-- ${body.ooxmlKind}: ${body.summary} -->`);
                break;
            case 'slide':
                parts.push(`<!-- Slide ${body.index} -->`);
                break;
        }
    }
    return parts.join('\n\n');
}
//# sourceMappingURL=doc-markdown.js.map