/**
 * Compare the HTML we sent with the HTML WeChat stored.
 * Platform rewrites (attribute order, data-*, image host) are not losses.
 */
export const DIFFERENCE_CODES = [
    'missing-bold',
    'missing-italic',
    'missing-link',
    'missing-style',
    'missing-block',
    'text-changed',
    'image-lost',
];
const CONTENT = new Set([
    'p', 'h2', 'h3', 'blockquote', 'section', 'strong', 'em', 'a', 'img', 'li', 'figure', 'figcaption',
]);
/** Properties the serializer is allowed to emit. */
export const STYLE_PROPERTIES = new Set([
    'font-size',
    'line-height',
    'color',
    'font-weight',
    'margin',
    'padding',
    'border-left',
    'text-align',
    'max-width',
    'height',
    'display',
]);
function decode(value) {
    return value
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'")
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&amp;', '&');
}
function parseStyle(value) {
    if (value === undefined)
        return [];
    const out = [];
    for (const part of value.split(';')) {
        const split = part.indexOf(':');
        if (split < 0)
            continue;
        const property = part.slice(0, split).trim().toLowerCase();
        const declared = part.slice(split + 1).trim();
        if (property.length === 0 || declared.length === 0)
            continue;
        if (!STYLE_PROPERTIES.has(property))
            continue;
        out.push([property, declared]);
    }
    out.sort((left, right) => (left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0));
    return out;
}
function parseAttrs(raw) {
    const style = /style\s*=\s*"([^"]*)"/i.exec(raw)?.[1];
    const href = /href\s*=\s*"([^"]*)"/i.exec(raw)?.[1];
    const src = /(?:^|\s)src\s*=\s*"([^"]*)"/i.exec(raw)?.[1];
    const dataSrc = /data-src\s*=\s*"([^"]*)"/i.exec(raw)?.[1];
    return {
        style: parseStyle(style),
        ...(href === undefined ? {} : { href: decode(href) }),
        ...(src === undefined ? {} : { src: decode(src) }),
        ...(dataSrc === undefined ? {} : { dataSrc: decode(dataSrc) }),
    };
}
function parseElements(html) {
    const root = [];
    const stack = [];
    let index = 0;
    while (index < html.length) {
        if (html[index] !== '<') {
            const next = html.indexOf('<', index);
            const text = decode(html.slice(index, next === -1 ? html.length : next));
            const parent = stack[stack.length - 1];
            if (parent !== undefined)
                parent.directText += text;
            index = next === -1 ? html.length : next;
            continue;
        }
        const end = html.indexOf('>', index);
        if (end < 0)
            break;
        if (html.startsWith('</', index)) {
            const tag = html.slice(index + 2, end).trim().toLowerCase();
            while (stack.length > 0) {
                const popped = stack.pop();
                if (popped?.tag === tag)
                    break;
            }
            index = end + 1;
            continue;
        }
        let raw = html.slice(index + 1, end).trim();
        const self = raw.endsWith('/');
        if (self)
            raw = raw.slice(0, -1).trim();
        const tag = (raw.split(/\s/)[0] ?? '').toLowerCase();
        const node = { tag, attrs: parseAttrs(raw), directText: '', children: [] };
        const parent = stack[stack.length - 1];
        if (parent === undefined)
            root.push(node);
        else
            parent.children.push(node);
        if (!self && tag !== 'img' && tag !== 'br')
            stack.push(node);
        index = end + 1;
    }
    return root;
}
function contentOf(nodes, out) {
    for (const node of nodes) {
        const marked = node.tag === 'img' || node.tag === 'strong' || node.tag === 'em' || node.tag === 'a';
        const visible = node.directText.trim().length > 0 || node.attrs.style.length > 0;
        if (CONTENT.has(node.tag) && (marked || visible))
            out.push(node);
        contentOf(node.children, out);
    }
}
function textOf(value) {
    return value.replace(/\s+/g, ' ').trim();
}
/** A WeChat-hosted image. The path may change between send and read-back. */
export function isWechatImage(url) {
    if (url === undefined || url.length === 0)
        return false;
    try {
        const host = new URL(url).host;
        return host.endsWith('qpic.cn') || host.endsWith('qlogo.cn');
    }
    catch {
        return false;
    }
}
function imageHosted(node) {
    return isWechatImage(node.attrs.src) || isWechatImage(node.attrs.dataSrc);
}
function add(codes, code) {
    codes.add(code);
}
/**
 * Fingerprint diff. `match` is true only when no difference code was recorded.
 * Kept and stripped list the allowlisted declarations we could pair by tag.
 */
export function compareHtml(sent, received) {
    const left = [];
    const right = [];
    contentOf(parseElements(sent), left);
    contentOf(parseElements(received), right);
    const codes = new Set();
    const kept = [];
    const stripped = [];
    const count = Math.max(left.length, right.length);
    for (let index = 0; index < count; index += 1) {
        const from = left[index];
        const to = right[index];
        if (from === undefined)
            continue;
        if (to === undefined) {
            add(codes, lossFor(from.tag));
            continue;
        }
        if (from.tag !== to.tag) {
            add(codes, lossFor(from.tag));
            continue;
        }
        if (textOf(from.directText) !== textOf(to.directText))
            add(codes, 'text-changed');
        const receivedStyle = new Map(to.attrs.style);
        for (const [property, value] of from.attrs.style) {
            const found = receivedStyle.get(property);
            if (found === value)
                kept.push({ tag: from.tag, property });
            else {
                stripped.push({ tag: from.tag, property });
                add(codes, 'missing-style');
            }
        }
        if (from.tag === 'a' && from.attrs.href !== to.attrs.href)
            add(codes, 'missing-link');
        if (from.tag === 'img' && !imageHosted(to))
            add(codes, 'image-lost');
    }
    const sentImages = left.filter(node => node.tag === 'img');
    const gotImages = right.filter(node => node.tag === 'img');
    if (sentImages.length !== gotImages.length)
        add(codes, 'image-lost');
    return {
        match: codes.size === 0,
        codes: [...codes],
        kept,
        stripped,
    };
}
function lossFor(tag) {
    if (tag === 'strong')
        return 'missing-bold';
    if (tag === 'em')
        return 'missing-italic';
    if (tag === 'a')
        return 'missing-link';
    if (tag === 'img')
        return 'image-lost';
    return 'missing-block';
}
//# sourceMappingURL=style-fingerprint.js.map