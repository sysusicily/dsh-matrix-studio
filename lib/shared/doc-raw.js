const INSPECT_MAX_LINES = 120;
const INSPECT_MAX_CHARS = 6000;
const MAP_MAX_CHARS = 2400;
const SLICES_MAX_CHARS = 10000;
const STOP_CLASSES = new Set([
    'card', 'btn', 'row', 'col', 'field', 'grid', 'muted', 'small', 'active', 'hidden', 'open', 'num', 'badge', 'alert',
]);
function splitLines(rawHtml) {
    return rawHtml.replace(/\r\n/g, '\n').split('\n');
}
function formatRange(lines, startIdx, endIdx) {
    const out = [];
    for (let i = startIdx; i <= endIdx && i < lines.length; i++) {
        out.push(`L${i + 1}: ${lines[i]}`);
    }
    return out.join('\n');
}
/**
 * Build a compact structural map of an interactive `rawHtml` document:
 * `<style>` ranges + `:root` variables, `<body>` major landmarks, and `<script>`
 * top-level symbol declarations with 1-based line numbers.
 */
export function buildRawHtmlMap(rawHtml, limit = MAP_MAX_CHARS) {
    const lines = splitLines(rawHtml);
    const parts = [`总计 ${lines.length} 行（${rawHtml.length} 字符）`];
    const styleRanges = [];
    const scriptRanges = [];
    const landmarks = [];
    const symbols = [];
    let rootBlock = '';
    let inStyle = false;
    let styleStart = -1;
    let inScript = false;
    let scriptStart = -1;
    let inRoot = false;
    const rootLines = [];
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lineNo = i + 1;
        if (!inStyle && /<style(?:\s[^>]*)?>/i.test(line)) {
            inStyle = true;
            styleStart = lineNo;
            if (/<\/style\s*>/i.test(line)) {
                styleRanges.push(`L${styleStart}-L${lineNo}`);
                inStyle = false;
            }
            continue;
        }
        if (inStyle) {
            if (!rootBlock && /:root\s*\{/.test(line)) {
                inRoot = true;
                rootLines.push(`L${lineNo}: ${line.trim()}`);
                if (line.includes('}')) {
                    inRoot = false;
                    rootBlock = rootLines.join('\n');
                }
            }
            else if (inRoot) {
                rootLines.push(`L${lineNo}: ${line.trim()}`);
                if (line.includes('}') || rootLines.length >= 12) {
                    inRoot = false;
                    rootBlock = rootLines.join('\n');
                }
            }
            if (/<\/style\s*>/i.test(line)) {
                styleRanges.push(`L${styleStart}-L${lineNo}`);
                inStyle = false;
            }
            continue;
        }
        if (!inScript && /<script(?:\s[^>]*)?>/i.test(line)) {
            inScript = true;
            scriptStart = lineNo;
            if (/<\/script\s*>/i.test(line)) {
                scriptRanges.push(`L${scriptStart}-L${lineNo}`);
                inScript = false;
            }
            continue;
        }
        if (inScript) {
            if (/<\/script\s*>/i.test(line)) {
                scriptRanges.push(`L${scriptStart}-L${lineNo}`);
                inScript = false;
                continue;
            }
            if (symbols.length < 40) {
                const fn = /^\s{0,4}(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(line);
                if (fn) {
                    symbols.push(`L${lineNo} function ${fn[1]}`);
                }
                else {
                    const decl = /^\s{0,4}(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/.exec(line);
                    if (decl)
                        symbols.push(`L${lineNo} ${decl[1]}`);
                }
            }
            continue;
        }
        if (landmarks.length < 30) {
            const m = /<(header|nav|main|aside|section|footer|form|div)\b([^>]*)>/i.exec(line);
            if (m) {
                const tag = m[1].toLowerCase();
                const attrs = m[2] ?? '';
                const id = /\bid="([^"]+)"/i.exec(attrs)?.[1];
                const cls = /\bclass="([^"]+)"/i.exec(attrs)?.[1];
                if (id || tag !== 'div') {
                    const label = `<${tag}${id ? `#${id}` : ''}${cls ? `.${cls.trim().split(/\s+/).slice(0, 2).join('.')}` : ''}>`;
                    landmarks.push(`L${lineNo} ${label}`);
                }
            }
        }
    }
    if (styleRanges.length)
        parts.push(`样式区间：${styleRanges.join(', ')}`);
    if (rootBlock)
        parts.push(`CSS 变量：\n${rootBlock.slice(0, 600)}`);
    if (landmarks.length)
        parts.push(`页面区块：${landmarks.join(' | ')}`);
    if (scriptRanges.length)
        parts.push(`脚本区间：${scriptRanges.join(', ')}`);
    if (symbols.length)
        parts.push(`脚本符号：${symbols.join(' | ')}`);
    const joined = parts.join('\n');
    return joined.length <= limit ? joined : `${joined.slice(0, limit - 24)}\n…（结构地图已截断）`;
}
function collectSearchTokens(anchors, userPrompt) {
    const byTerm = new Map();
    const add = (raw, weight) => {
        const term = raw.trim();
        if (term.length < 2 || term.length > 64)
            return;
        const lower = term.toLowerCase();
        const prev = byTerm.get(lower);
        if (!prev || prev.weight < weight)
            byTerm.set(lower, { term, lower, weight });
    };
    for (const a of anchors) {
        const inter = a.interactive;
        if (inter) {
            for (const m of inter.selector.matchAll(/#([A-Za-z_][\w-]{1,50})/g))
                add(m[1], 10);
            for (const m of inter.selector.matchAll(/\.([A-Za-z_][\w-]{2,50})/g)) {
                if (!STOP_CLASSES.has(m[1]))
                    add(m[1], 5);
            }
            if (inter.outerHtml) {
                for (const m of inter.outerHtml.matchAll(/\bid="([A-Za-z_][\w-]{1,50})"/g))
                    add(m[1], 9);
                for (const m of inter.outerHtml.matchAll(/\bfor="([A-Za-z_][\w-]{1,50})"/g))
                    add(m[1], 7);
            }
        }
        const quoteParts = a.quote
            .replace(/[^\p{L}\p{N}_-]+/gu, ' ')
            .split(/\s+/)
            .filter(w => w.length >= 2 && w.length <= 24)
            .slice(0, 6);
        for (const part of quoteParts)
            add(part, 6);
    }
    if (userPrompt) {
        for (const m of userPrompt.matchAll(/#([A-Za-z_][\w-]{1,50})/g))
            add(m[1], 9);
        const words = userPrompt
            .replace(/[^\p{L}\p{N}_-]+/gu, ' ')
            .split(/\s+/)
            .filter(w => w.length >= 2 && w.length <= 24)
            .slice(0, 10);
        for (const w of words)
            add(w, 4);
    }
    return [...byTerm.values()].sort((a, b) => b.weight - a.weight).slice(0, 24);
}
/**
 * Extract compact, high-signal line windows from `rawHtml` around hits matching
 * interactive anchors and the user's latest prompt. Strictly bounded by `budget`.
 */
export function sliceRawHtml(rawHtml, options = {}) {
    const budget = options.budget ?? SLICES_MAX_CHARS;
    const lines = splitLines(rawHtml);
    if (rawHtml.length <= budget) {
        return formatRange(lines, 0, lines.length - 1);
    }
    const tokens = collectSearchTokens(options.anchors ?? [], options.userPrompt);
    const scored = [];
    for (let i = 0; i < lines.length; i++) {
        const lower = lines[i].toLowerCase();
        let score = 0;
        for (const t of tokens) {
            if (lower.includes(t.lower))
                score += t.weight;
        }
        if (score > 0)
            scored.push({ line: i, score });
    }
    // Build merged windows from top-scoring lines, fallback to head + body start when no tokens matched.
    const windows = [];
    if (scored.length === 0) {
        windows.push({ start: 0, end: Math.min(lines.length - 1, 79), score: 1 });
    }
    else {
        scored.sort((a, b) => b.score - a.score || a.line - b.line);
        for (const hit of scored.slice(0, 40)) {
            const start = Math.max(0, hit.line - 8);
            const end = Math.min(lines.length - 1, hit.line + 8);
            const existing = windows.find(w => start <= w.end + 2 && end >= w.start - 2);
            if (existing) {
                existing.start = Math.min(existing.start, start);
                existing.end = Math.max(existing.end, end);
                existing.score = Math.max(existing.score, hit.score);
            }
            else {
                windows.push({ start, end, score: hit.score });
            }
        }
        windows.sort((a, b) => b.score - a.score || a.start - b.start);
    }
    const chosen = [];
    let used = 0;
    for (const w of windows) {
        const snippet = formatRange(lines, w.start, w.end);
        if (used + snippet.length + 32 > budget) {
            if (chosen.length === 0) {
                chosen.push({ start: w.start, end: Math.min(w.end, w.start + 30) });
            }
            continue;
        }
        chosen.push({ start: w.start, end: w.end });
        used += snippet.length + 32;
    }
    chosen.sort((a, b) => a.start - b.start);
    const blocks = chosen.map(w => `--- L${w.start + 1}-L${w.end + 1} ---\n${formatRange(lines, w.start, w.end)}`);
    const out = blocks.join('\n\n');
    return out.length <= budget ? out : `${out.slice(0, budget - 24)}\n…（切片已截断）`;
}
/**
 * On-demand read-only slice lookup for `mode: "inspect"`.
 * Bounded to at most 120 lines and 6 KB per call.
 */
export function inspectRawHtmlSlice(rawHtml, args) {
    const lines = splitLines(rawHtml);
    const totalLines = lines.length;
    if (args.startLine !== undefined) {
        const startIdx = Math.max(0, args.startLine - 1);
        if (startIdx >= totalLines) {
            return { ok: false, reason: `startLine=${args.startLine} 超出文件总行数（共 ${totalLines} 行）。` };
        }
        const requestedEnd = args.endLine !== undefined ? args.endLine - 1 : startIdx + 79;
        const endIdx = Math.min(totalLines - 1, Math.min(requestedEnd, startIdx + INSPECT_MAX_LINES - 1));
        let text = formatRange(lines, startIdx, endIdx);
        if (text.length > INSPECT_MAX_CHARS) {
            text = `${text.slice(0, INSPECT_MAX_CHARS - 32)}\n…（单次查阅上限 6KB，请缩小行段）`;
        }
        return {
            ok: true,
            totalLines,
            text: `【源码行段 L${startIdx + 1}-L${endIdx + 1} / 共 ${totalLines} 行】\n${text}`,
        };
    }
    if (args.query) {
        const q = args.query.toLowerCase();
        const hits = [];
        for (let i = 0; i < totalLines; i++) {
            if (lines[i].toLowerCase().includes(q))
                hits.push(i);
        }
        if (hits.length === 0) {
            return { ok: false, reason: `未在源码中找到 "${args.query}"（共 ${totalLines} 行）。` };
        }
        const windows = [];
        for (const h of hits.slice(0, 12)) {
            const start = Math.max(0, h - 6);
            const end = Math.min(totalLines - 1, h + 6);
            const prev = windows.at(-1);
            if (prev && start <= prev.end + 1)
                prev.end = Math.max(prev.end, end);
            else
                windows.push({ start, end });
        }
        const chunks = [];
        let used = 0;
        let lineBudget = INSPECT_MAX_LINES;
        for (const w of windows) {
            const count = w.end - w.start + 1;
            if (count > lineBudget)
                break;
            const seg = `--- L${w.start + 1}-L${w.end + 1} ---\n${formatRange(lines, w.start, w.end)}`;
            if (used + seg.length > INSPECT_MAX_CHARS)
                break;
            chunks.push(seg);
            used += seg.length + 2;
            lineBudget -= count;
        }
        return {
            ok: true,
            totalLines,
            text: `【搜索 "${args.query}" 命中 ${hits.length} 行（共 ${totalLines} 行）】\n${chunks.join('\n\n')}`,
        };
    }
    return { ok: false, reason: '请提供 startLine 或 query 参数。' };
}
//# sourceMappingURL=doc-raw.js.map