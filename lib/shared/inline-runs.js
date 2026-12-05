/**
 * Inline marks on a WeChat text block.
 * `text` on the block is the plain concatenation. Marks are optional.
 */
const RUN_KINDS = new Set(['paragraph', 'heading', 'quote', 'list']);
/** WeChat body blocks may carry marks. Titles, covers, and Xiaohongshu blocks may not. */
export function runsAllowed(channel, kind) {
    return channel === 'wx' && RUN_KINDS.has(kind);
}
/** An http(s) URL with a host. Anything else stays ordinary text. */
export function isHttpUrl(value) {
    try {
        const url = new URL(value);
        return (url.protocol === 'http:' || url.protocol === 'https:') && url.host.length > 0;
    }
    catch {
        return false;
    }
}
/**
 * Read marks stored on a work file.
 * Throws `invalid runs` when the shape, the link, or the concatenation is wrong.
 */
export function parseStoredRuns(value, text) {
    if (!Array.isArray(value) || value.length === 0)
        throw new Error('invalid runs');
    const runs = [];
    for (const item of value) {
        if (item === null || typeof item !== 'object' || Array.isArray(item))
            throw new Error('invalid runs');
        const raw = item;
        if (typeof raw.text !== 'string')
            throw new Error('invalid runs');
        if (raw.kind === 'text' || raw.kind === 'strong' || raw.kind === 'em') {
            runs.push({ kind: raw.kind, text: raw.text });
            continue;
        }
        if (raw.kind === 'link') {
            if (typeof raw.href !== 'string' || !isHttpUrl(raw.href))
                throw new Error('invalid runs');
            runs.push({ kind: 'link', text: raw.text, href: raw.href });
            continue;
        }
        throw new Error('invalid runs');
    }
    if (runs.map(run => run.text).join('') !== text)
        throw new Error('invalid runs');
    return runs;
}
/**
 * Split one block's Markdown into plain text and marks.
 * Unclosed markers stay as characters. A non-http link keeps its label and address as text.
 */
export function parseInline(source) {
    const runs = [];
    let index = 0;
    const pushText = (value) => {
        if (value.length === 0)
            return;
        const last = runs[runs.length - 1];
        if (last !== undefined && last.kind === 'text')
            last.text += value;
        else
            runs.push({ kind: 'text', text: value });
    };
    while (index < source.length) {
        if (source.startsWith('**', index)) {
            const end = source.indexOf('**', index + 2);
            const body = end > index + 2 ? source.slice(index + 2, end) : '';
            if (end > index + 2 && !body.includes('\n')) {
                runs.push({ kind: 'strong', text: body });
                index = end + 2;
                continue;
            }
        }
        if (source[index] === '*' && source[index + 1] !== '*') {
            const end = source.indexOf('*', index + 1);
            const body = end > index + 1 ? source.slice(index + 1, end) : '';
            if (end > index + 1 && !body.includes('\n') && !body.includes('*')) {
                runs.push({ kind: 'em', text: body });
                index = end + 1;
                continue;
            }
        }
        if (source[index] === '[') {
            const match = /^\[([^\[\]]+)\]\(([^)\s]+)\)/.exec(source.slice(index));
            if (match !== null) {
                const label = match[1] ?? '';
                const href = match[2] ?? '';
                if (isHttpUrl(href))
                    runs.push({ kind: 'link', text: label, href });
                else
                    pushText(`${label}${href}`);
                index += match[0].length;
                continue;
            }
        }
        const nextStar = source.indexOf('*', index + 1);
        const nextLink = source.indexOf('[', index + 1);
        const candidates = [nextStar, nextLink].filter(at => at >= 0);
        const next = candidates.length === 0 ? source.length : Math.min(...candidates);
        pushText(source.slice(index, next));
        index = next;
    }
    const text = runs.map(run => run.text).join('');
    if (!runs.some(run => run.kind !== 'text'))
        return { text };
    return { text, runs };
}
/** Write marks back to Markdown. A block without marks returns its plain text. */
export function renderInline(runs, text) {
    if (runs === undefined || runs.length === 0)
        return text;
    return runs.map(run => {
        if (run.kind === 'strong')
            return `**${run.text}**`;
        if (run.kind === 'em')
            return `*${run.text}*`;
        if (run.kind === 'link')
            return `[${run.text}](${run.href})`;
        return run.text;
    }).join('');
}
//# sourceMappingURL=inline-runs.js.map