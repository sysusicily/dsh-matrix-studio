import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const ATX = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const FENCE = /^\s{0,3}(?:```+|~~~+)\s*([\w+-]*)\s*$/;
const RULE = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;
const ITEM = /^([ \t]*)(?:([-*+])|(\d{1,9})[.)])\s+(.*)$/;
/** A block longer than this is folded on arrival. */
const FOLD_LINES = 12;
const FOLD_CHARS = 520;
function depthOf(indent) {
    return Math.min(3, Math.floor(indent.replaceAll('\t', '  ').length / 2));
}
/**
 * Split one answer into display blocks. Unknown shapes stay paragraphs, so no
 * words are ever lost to a construct the parser does not recognise.
 */
export function parseChatBlocks(source) {
    const lines = source.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n');
    const blocks = [];
    let paragraph = [];
    let list;
    let quote = [];
    let fence;
    const flushParagraph = () => {
        const text = paragraph.join('\n').trim();
        paragraph = [];
        if (text.length > 0)
            blocks.push({ kind: 'paragraph', text });
    };
    const flushList = () => {
        if (list !== undefined)
            blocks.push(list);
        list = undefined;
    };
    const flushQuote = () => {
        const text = quote.join('\n').trim();
        quote = [];
        if (text.length > 0)
            blocks.push({ kind: 'quote', text });
    };
    for (const line of lines) {
        if (fence !== undefined) {
            if (FENCE.test(line)) {
                blocks.push({ kind: 'code', lang: fence.lang, text: fence.body.join('\n') });
                fence = undefined;
            }
            else
                fence.body.push(line);
            continue;
        }
        const open = FENCE.exec(line);
        if (open !== null) {
            flushParagraph();
            flushList();
            flushQuote();
            fence = { lang: (open[1] ?? '').toLowerCase(), body: [] };
            continue;
        }
        if (line.trim().length === 0) {
            flushParagraph();
            flushList();
            flushQuote();
            continue;
        }
        const heading = ATX.exec(line);
        if (heading !== null) {
            flushParagraph();
            flushList();
            flushQuote();
            const text = (heading[2] ?? '').trim();
            if (text.length > 0)
                blocks.push({ kind: 'heading', level: (heading[1] ?? '#').length, text });
            continue;
        }
        if (RULE.test(line)) {
            flushParagraph();
            flushList();
            flushQuote();
            blocks.push({ kind: 'rule' });
            continue;
        }
        const quoted = QUOTE.exec(line);
        if (quoted !== null) {
            flushParagraph();
            flushList();
            quote.push(quoted[1] ?? '');
            continue;
        }
        const item = ITEM.exec(line);
        if (item !== null) {
            flushParagraph();
            flushQuote();
            const ordered = item[3] !== undefined;
            if (list === undefined || list.ordered !== ordered) {
                flushList();
                list = { kind: 'list', ordered, items: [] };
            }
            list.items.push({ depth: depthOf(item[1] ?? ''), text: (item[4] ?? '').trim() });
            continue;
        }
        flushList();
        flushQuote();
        paragraph.push(line);
    }
    flushParagraph();
    flushList();
    flushQuote();
    if (fence !== undefined)
        blocks.push({ kind: 'code', lang: fence.lang, text: fence.body.join('\n') });
    return blocks;
}
/**
 * Render one inline run as React nodes. Unclosed markers stay literal, which
 * is what makes a message that merely mentions `*` still readable.
 */
export function inlineNodes(source, prefix) {
    const nodes = [];
    let plain = '';
    let index = 0;
    let serial = 0;
    const flush = () => {
        if (plain.length === 0)
            return;
        nodes.push(plain);
        plain = '';
    };
    while (index < source.length) {
        const char = source[index];
        if (char === '`') {
            const end = source.indexOf('`', index + 1);
            if (end > index + 1) {
                flush();
                nodes.push(_jsx("code", { children: source.slice(index + 1, end) }, `${prefix}-c${serial++}`));
                index = end + 1;
                continue;
            }
        }
        if (char === '*' && source[index + 1] === '*') {
            const end = source.indexOf('**', index + 2);
            if (end > index + 2) {
                flush();
                nodes.push(_jsx("strong", { children: inlineNodes(source.slice(index + 2, end), `${prefix}b${serial}`) }, `${prefix}-b${serial++}`));
                index = end + 2;
                continue;
            }
        }
        if (char === '*') {
            const end = source.indexOf('*', index + 1);
            if (end > index + 1 && source[end + 1] !== '*') {
                flush();
                nodes.push(_jsx("em", { children: inlineNodes(source.slice(index + 1, end), `${prefix}i${serial}`) }, `${prefix}-i${serial++}`));
                index = end + 1;
                continue;
            }
        }
        if (char === '[') {
            const match = /^\[([^[\]]+)]\((https?:\/\/[^)\s]+)\)/.exec(source.slice(index));
            if (match !== null) {
                flush();
                nodes.push(_jsx("a", { href: match[2], target: "_blank", rel: "noopener noreferrer", children: inlineNodes(match[1] ?? '', `${prefix}a${serial}`) }, `${prefix}-a${serial++}`));
                index += match[0].length;
                continue;
            }
        }
        plain += char;
        index += 1;
    }
    flush();
    return nodes;
}
/** A long payload the model pasted back, rather than a sentence with braces. */
function looksLikeJson(text) {
    const trimmed = text.trim();
    if (trimmed.length < 240)
        return false;
    if (!/^[{[]/.test(trimmed) || !/[\]}]$/.test(trimmed))
        return false;
    return /"\s*:/.test(trimmed) || /","/.test(trimmed);
}
function prettyJson(text) {
    try {
        return JSON.stringify(JSON.parse(text), null, 2);
    }
    catch {
        return text;
    }
}
function CodeBlock({ lang, text }) {
    const lines = text.split('\n');
    const label = (lang.length > 0 ? lang : 'code').toUpperCase();
    const body = (_jsx("pre", { className: "dsh-matrix-studio-md-pre", children: _jsx("code", { children: text }) }));
    if (lines.length <= FOLD_LINES && text.length <= FOLD_CHARS)
        return body;
    return (_jsxs("details", { className: "dsh-matrix-studio-md-code", "data-folded": "true", children: [_jsxs("summary", { children: [_jsx("span", { className: "dsh-matrix-studio-md-code-lang", children: label }), _jsxs("span", { className: "dsh-matrix-studio-md-code-lines", children: [lines.length, " \u884C"] })] }), body] }));
}
function blockNode(block, index) {
    switch (block.kind) {
        case 'paragraph': {
            const text = block.text.trim();
            if (looksLikeJson(text))
                return _jsx(CodeBlock, { lang: "json", text: prettyJson(text) }, `json-${index}`);
            return _jsx("p", { children: inlineNodes(text, `p${index}`) }, index);
        }
        case 'heading': {
            const level = Math.min(6, Math.max(1, block.level));
            const Tag = `h${level}`;
            return _jsx(Tag, { "data-level": level, children: inlineNodes(block.text, `h${index}`) }, index);
        }
        case 'list': {
            const Tag = block.ordered ? 'ol' : 'ul';
            return (_jsx(Tag, { children: block.items.map((item, position) => (_jsx("li", { style: item.depth > 0 ? { marginLeft: `${item.depth * 1.1}rem` } : undefined, children: inlineNodes(item.text, `l${index}-${position}`) }, position))) }, index));
        }
        case 'quote':
            return _jsx("blockquote", { children: inlineNodes(block.text, `q${index}`) }, index);
        case 'code':
            return _jsx(CodeBlock, { lang: block.lang, text: block.text }, index);
        case 'rule':
            return _jsx("hr", {}, index);
    }
}
/** One answer as rich text. Safe for any string a session window carries. */
export function ChatMarkdown({ text }) {
    const blocks = parseChatBlocks(text);
    return _jsx("div", { className: "dsh-matrix-studio-md", children: blocks.map(blockNode) });
}
//# sourceMappingURL=chat-markdown.js.map