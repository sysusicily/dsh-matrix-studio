/**
 * Turn a saved HTML page into the fragment the document canvas can store.
 *
 * A file from disk is a whole document: `html`, `head`, and `body` are skipped
 * by the block parser, children included, so handing that file over unchanged
 * would save an empty page. This lifts the title and the head styles, then
 * returns the body. A fragment that is already a piece of a page is left as it is.
 */
import { parse, serializeOuter } from 'parse5';
import { DOC_BYTES, fits } from './doc.js';
import { WORK_TITLE_MAX } from './work.js';
function isElement(node) {
    return node.nodeName[0] !== '#' && 'tagName' in node && 'childNodes' in node;
}
function textOf(node) {
    if (node.nodeName === '#text' && 'value' in node)
        return node.value;
    if (!('childNodes' in node))
        return '';
    return node.childNodes.map(textOf).join('');
}
/** Active subtrees are not content. Drop them here so a script-only page stays empty. */
const dropped = new Set(['script', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'noscript', 'template']);
function outer(node) {
    if (node.nodeName === '#text' && 'value' in node)
        return node.value;
    if (!isElement(node) || dropped.has(node.tagName.toLowerCase()))
        return '';
    return serializeOuter(node);
}
function clipTitle(value) {
    const clean = value.replace(/\p{Cc}/gu, ' ').replace(/\s+/g, ' ').trim();
    const chars = Array.from(new Intl.Segmenter().segment(clean), part => part.segment);
    return chars.slice(0, WORK_TITLE_MAX).join('');
}
/** Whether an HTML source includes executable `<script>` tags. */
export function hasInteractiveScript(raw) {
    return typeof raw === 'string' && /<\s*script(?:\s[^>]*)?>/i.test(raw);
}
/** Read a title and a storable fragment out of a local file or a fetched page. */
export function prepareImportedHtml(raw) {
    if (typeof raw !== 'string')
        throw Error('invalid');
    const source = raw.replace(/^\uFEFF/, '');
    if (!fits(source, DOC_BYTES))
        throw Error('too-large');
    const trimmed = source.trim();
    if (!trimmed)
        throw Error('empty');
    if (!/<\s*(?:html|head|body)\b/i.test(trimmed))
        return { title: '', html: trimmed };
    const styles = [];
    let title = '';
    let body = '';
    const visit = (node, where) => {
        if (!isElement(node)) {
            if ('childNodes' in node)
                for (const child of node.childNodes)
                    visit(child, where);
            return;
        }
        const tag = node.tagName.toLowerCase();
        if (tag === 'html') {
            for (const child of node.childNodes)
                visit(child, 'top');
            return;
        }
        if (tag === 'head') {
            for (const child of node.childNodes)
                visit(child, 'head');
            return;
        }
        if (tag === 'body') {
            body = node.childNodes.map(outer).join('');
            return;
        }
        if (where === 'head' && tag === 'title' && title.length === 0)
            title = clipTitle(textOf(node));
        if (where === 'head' && tag === 'style')
            styles.push(serializeOuter(node));
    };
    visit(parse(source), 'top');
    const html = `${styles.join('')}${body}`.trim();
    if (!html)
        throw Error('empty');
    return { title, html };
}
//# sourceMappingURL=doc-import.js.map