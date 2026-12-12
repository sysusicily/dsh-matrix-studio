import { docId } from '../shared/doc.js';
import { htmlBlockText, leaves, leafText } from '../shared/doc-sanitize.js';
/** Cross-realm element check (works for nodes inside an iframe document). */
function isElement(node) {
    return node !== null && typeof node === 'object' && node.nodeType === 1;
}
export function paperRange(root) {
    const selection = root.ownerDocument.getSelection();
    if (!selection?.rangeCount)
        return;
    const range = selection.getRangeAt(0);
    if (root.contains(range.commonAncestorContainer))
        return range;
}
export function selectRange(range) {
    const selection = range.startContainer.ownerDocument?.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
}
// The browser counts children for element endpoints, UTF-16 for text endpoints.
// Flatten inline markup only; never count separators between two leaves.
function units(node) {
    if (node.nodeType === Node.TEXT_NODE)
        return node.nodeValue.length;
    if (node.nodeName === 'STYLE' || node.nodeName === 'SCRIPT')
        return 0;
    if (node.nodeName === 'BR')
        return 1;
    let length = 0;
    for (const child of node.childNodes)
        length += units(child);
    return length;
}
function insideIgnored(el, node) {
    let cur = node;
    while (cur && cur !== el) {
        if (cur.nodeName === 'STYLE' || cur.nodeName === 'SCRIPT')
            return true;
        cur = cur.parentNode;
    }
    return false;
}
function offset(el, node, index, outside) {
    if (!el.contains(node))
        return outside;
    let n = node.nodeType === Node.TEXT_NODE ? (insideIgnored(el, node) ? 0 : index) : 0;
    if (node.nodeType !== Node.TEXT_NODE && !insideIgnored(el, node)) {
        for (let i = 0; i < index; i++)
            n += units(node.childNodes[i]);
    }
    while (node !== el) {
        for (let prev = node.previousSibling; prev; prev = prev.previousSibling)
            n += units(prev);
        node = node.parentNode;
    }
    return n;
}
function point(el, n) {
    const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (insideIgnored(el, node))
            continue;
        if (node.nodeType === Node.TEXT_NODE) {
            if (n <= node.nodeValue.length)
                return [node, n];
            n -= node.nodeValue.length;
        }
        else if (node.nodeName === 'BR') {
            if (!n)
                return [node.parentNode, Array.prototype.indexOf.call(node.parentNode.childNodes, node)];
            n--;
        }
    }
    return [el, el.childNodes.length];
}
export function leafRange(el, start, end) {
    const range = el.ownerDocument.createRange();
    range.setStart(...point(el, start));
    range.setEnd(...point(el, end));
    return range;
}
// Formatting can change both the block tag and nesting. Keep positions relative
// to the leaf (not to its old parent or to a global text index).
export function bookmarkLeaves(root, range) {
    function save(node, index) {
        const el = (isElement(node) ? node : node.parentElement)?.closest('[data-leaf]');
        if (!el)
            return;
        return { id: el.dataset.leaf, at: offset(el, node, index, 0) };
    }
    const start = save(range.startContainer, range.startOffset);
    const end = save(range.endContainer, range.endOffset);
    return () => {
        if (!start || !end)
            return;
        const nodes = new Map(Array.from(root.querySelectorAll('[data-leaf]'), el => [el.dataset.leaf, el]));
        const a = nodes.get(start.id);
        const b = nodes.get(end.id);
        if (!a || !b)
            return;
        const next = root.ownerDocument.createRange();
        next.setStart(...point(a, start.at));
        next.setEnd(...point(b, end.at));
        selectRange(next);
    };
}
function boundary(text, index) {
    if (index === 0 || index === text.length)
        return true;
    if (!Intl.Segmenter)
        return /^[\x00-\x7f]*$/.test(text);
    return new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text).containing(index)?.index === index;
}
export function captureRanges(root, blocks, range, existing, zh) {
    const result = [];
    if (range.collapsed || !root.contains(range.commonAncestorContainer))
        return result;
    const byId = new Map(blocks.map(block => [block.id, block]));
    for (const top of root.children) {
        const block = byId.get(top.getAttribute('data-block'));
        if (!block || !range.intersectsNode(top))
            continue;
        if (block.kind === 'html') {
            if (!isElement(top))
                continue;
            const text = htmlBlockText(block.html);
            if (!text.trim())
                continue;
            const start = offset(top, range.startContainer, range.startOffset, 0);
            const end = offset(top, range.endContainer, range.endOffset, text.length);
            const quote = text.slice(start, end);
            if (!quote.trim())
                continue;
            if (!boundary(text, start) || !boundary(text, end)) {
                throw new Error(zh ? '请选取完整字符' : 'Select complete characters');
            }
            for (const a of existing) {
                if (a.blockId !== block.id || a.leafId !== block.id || end <= a.start || start >= a.end)
                    continue;
                if (a.start === start && a.end === end)
                    throw new Error(zh ? '已引用' : 'Already attached');
                throw new Error(zh ? '选区与已有引用重叠' : 'Selection overlaps a reference');
            }
            result.push({ rangeId: docId(), blockId: block.id, baseRevision: block.revision,
                leafId: block.id, start, end, quote });
            continue;
        }
        const parts = leaves(block);
        const elements = top.hasAttribute('data-leaf') ? [top] : top.querySelectorAll('[data-leaf]');
        for (const [i, el] of Array.from(elements).entries()) {
            const leaf = parts[i];
            if (!isElement(el) || !leaf || !range.intersectsNode(el))
                continue;
            const text = leafText(leaf);
            const start = offset(el, range.startContainer, range.startOffset, 0);
            const end = offset(el, range.endContainer, range.endOffset, text.length);
            const quote = text.slice(start, end);
            if (!quote.trim())
                continue;
            if (!boundary(text, start) || !boundary(text, end)) {
                throw new Error(zh ? '请选取完整字符' : 'Select complete characters');
            }
            for (const a of existing) {
                if (a.blockId !== block.id || a.leafId !== leaf.id || end <= a.start || start >= a.end)
                    continue;
                if (a.start === start && a.end === end)
                    throw new Error(zh ? '已引用' : 'Already attached');
                throw new Error(zh ? '选区与已有引用重叠' : 'Selection overlaps a reference');
            }
            result.push({ rangeId: docId(), blockId: block.id, baseRevision: block.revision,
                leafId: leaf.id, start, end, quote });
        }
    }
    return result;
}
export function findHighlight(root, blocks, anchor) {
    const block = blocks.find(b => b.id === anchor.blockId);
    if (!block || block.revision !== anchor.baseRevision)
        return;
    if (block.kind === 'html') {
        const text = htmlBlockText(block.html);
        if (anchor.leafId !== block.id || text.slice(anchor.start, anchor.end) !== anchor.quote)
            return;
        const el = Array.from(root.querySelectorAll('[data-block]'))
            .find(node => node.dataset.block === block.id);
        if (el)
            return leafRange(el, anchor.start, anchor.end);
        return;
    }
    const leaf = leaves(block).find(l => l.id === anchor.leafId);
    if (!leaf || leafText(leaf).slice(anchor.start, anchor.end) !== anchor.quote)
        return;
    const el = Array.from(root.querySelectorAll('[data-leaf]'))
        .find(node => node.dataset.leaf === leaf.id && node.closest('[data-block]')?.dataset.block === block.id);
    if (el)
        return leafRange(el, anchor.start, anchor.end);
}
//# sourceMappingURL=doc-selection.js.map