import { docId } from '../shared/doc.js';
import { htmlBlockText, leaves, leafText, tableBlockText } from '../shared/doc-sanitize.js';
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
// Keep in sync with INLINE_TAGS / TEXT_HOST_TAGS in doc-sanitize.ts.
const INLINE_TAGS = new Set('a abbr b bdi bdo br cite code data del dfn em i img ins kbd mark q s samp small span strong sub sup time u var wbr'.split(' '));
const TEXT_HOST_TAGS = new Set('p h1 h2 h3 h4 h5 h6 li td th figcaption dt dd blockquote pre caption button label summary legend'.split(' '));
function isInlineTag(tag) {
    return INLINE_TAGS.has(tag.toLowerCase());
}
function isPhrasingContainer(el) {
    return Array.from(el.children).every(child => isInlineTag(child.tagName));
}
/** Nearest element that owns one flat run of text: a paragraph, cell, heading, or inline-only box. */
function textHostOf(node, bound) {
    if (node === bound || !bound.contains(node))
        return;
    const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!el || el === bound || !bound.contains(el) || el.closest('style, script'))
        return;
    let cur = el;
    while (isInlineTag(cur.tagName)) {
        const parent = cur.parentElement;
        if (!parent || parent === bound || !bound.contains(parent))
            break;
        if (isInlineTag(parent.tagName) || TEXT_HOST_TAGS.has(parent.tagName.toLowerCase()) || isPhrasingContainer(parent)) {
            cur = parent;
            continue;
        }
        break;
    }
    if (isInlineTag(cur.tagName) || TEXT_HOST_TAGS.has(cur.tagName.toLowerCase()) || isPhrasingContainer(cur))
        return cur;
}
/**
 * The single text container for a selection whose words all sit at the same
 * level. A heading plus the paragraph under it, or two cards, returns nothing.
 */
export function sameLevelTextHost(root, range) {
    if (range.collapsed || !root.contains(range.commonAncestorContainer))
        return;
    const start = textHostOf(range.startContainer, root);
    const end = textHostOf(range.endContainer, root);
    if (!start || start !== end)
        return;
    if (start.closest('[data-opaque],[data-slide]'))
        return;
    return start;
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
const graphemeSegmenter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : undefined;
function boundary(text, index) {
    if (index === 0 || index === text.length)
        return true;
    if (!graphemeSegmenter)
        return /^[\x00-\x7f]*$/.test(text);
    return graphemeSegmenter.segment(text).containing(index)?.index === index;
}
function blockElements(root) {
    return Array.from(root.querySelectorAll('[data-block]'))
        .filter(el => el.parentElement?.closest('[data-block]') === null);
}
export function captureRanges(root, blocks, range, existing, zh) {
    const result = [];
    if (range.collapsed || !root.contains(range.commonAncestorContainer))
        return result;
    const byId = new Map(blocks.map(block => [block.id, block]));
    for (const top of blockElements(root)) {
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
/** Compute deterministic child-element index path from `blockRoot` to `target`. */
export function computeElementLocator(blockRoot, target) {
    const path = [];
    let cur = target;
    while (cur && cur !== blockRoot) {
        const parent = cur.parentElement;
        if (!parent)
            break;
        const idx = Array.prototype.indexOf.call(parent.children, cur);
        if (idx < 0)
            break;
        path.unshift(idx);
        cur = parent;
    }
    return { path, tag: target.nodeName.toLowerCase() };
}
/** Find a descendant element inside `blockRoot` by deterministic child-element path. */
export function resolveElementByPath(blockRoot, path) {
    let cur = blockRoot;
    for (const idx of path) {
        const next = cur.children[idx];
        if (!isElement(next))
            return undefined;
        cur = next;
    }
    return cur;
}
const domTableGridCache = new WeakMap();
/** Expand a DOM `<table>` (including `colspan`/`rowspan`) into a 2D logical grid. */
export function buildDomTableGrid(table) {
    const rows = [];
    let cellCount = 0;
    for (const child of Array.from(table.children)) {
        const tag = child.nodeName.toLowerCase();
        if (tag === 'tr') {
            rows.push(child);
            cellCount += child.children.length;
        }
        else if (tag === 'thead' || tag === 'tbody' || tag === 'tfoot') {
            for (const tr of Array.from(child.children)) {
                if (tr.nodeName.toLowerCase() === 'tr') {
                    rows.push(tr);
                    cellCount += tr.children.length;
                }
            }
        }
    }
    const cached = domTableGridCache.get(table);
    if (cached && cached.rowCount === rows.length && cached.cellCount === cellCount) {
        return cached.grid;
    }
    const grid = Array.from({ length: rows.length }, () => []);
    let colCount = 0;
    const byEl = new Map();
    for (let r = 0; r < rows.length; r++) {
        let c = 0;
        for (const child of Array.from(rows[r].children)) {
            const tag = child.nodeName.toLowerCase();
            if (tag !== 'th' && tag !== 'td')
                continue;
            const cell = child;
            while (grid[r][c] !== undefined)
                c++;
            const colspan = Math.max(1, cell.colSpan || Number.parseInt(cell.getAttribute('colspan') ?? '1', 10) || 1);
            const rowspan = Math.max(1, cell.rowSpan || Number.parseInt(cell.getAttribute('rowspan') ?? '1', 10) || 1);
            const entry = { cell, originRow: r, originCol: c, colspan, rowspan };
            byEl.set(cell, entry);
            for (let dr = 0; dr < rowspan; dr++) {
                if (!grid[r + dr])
                    grid[r + dr] = [];
                for (let dc = 0; dc < colspan; dc++)
                    grid[r + dr][c + dc] = entry;
            }
            c += colspan;
            if (c > colCount)
                colCount = c;
        }
    }
    const result = {
        rows,
        grid,
        colCount,
        findCell: (cell) => byEl.get(cell),
        cellsInCol: (colIndex) => {
            const out = [];
            const seen = new Set();
            for (let r = 0; r < grid.length; r++) {
                const entry = grid[r]?.[colIndex];
                if (entry && !seen.has(entry.cell)) {
                    seen.add(entry.cell);
                    out.push(entry.cell);
                }
            }
            return out;
        },
    };
    domTableGridCache.set(table, { rowCount: rows.length, cellCount, grid: result });
    return result;
}
/** Capture an anchor for a table cell, logical row, logical column, or whole table. */
export function captureTableScopeAnchor(root, block, table, scope, rowIndex, colIndex, existing, zh) {
    if (scope === 'table') {
        return captureElementAnchor(root, block, table, existing, zh);
    }
    const top = blockElements(root).find(node => node.getAttribute('data-block') === block.id);
    if (!top || !isElement(top) || !top.contains(table))
        return undefined;
    const grid = buildDomTableGrid(table);
    const tableLoc = computeElementLocator(top, table);
    const tablePath = tableLoc.path.length > 0 ? tableLoc.path : undefined;
    if (scope === 'row') {
        const tr = grid.rows[rowIndex];
        if (!tr)
            return undefined;
        const cells = Array.from(tr.children).filter(el => el.nodeName.toLowerCase() === 'th' || el.nodeName.toLowerCase() === 'td');
        const quote = cells.map(c => (c.textContent ?? '').trim()).join(' | ') || (zh ? `表格第 ${rowIndex + 1} 行` : `Table row ${rowIndex + 1}`);
        for (const a of existing) {
            if (a.blockId === block.id && a.table?.scope === 'row' && a.table.rowIndex === rowIndex) {
                throw new Error(zh ? `第 ${rowIndex + 1} 行已引用` : `Row ${rowIndex + 1} already attached`);
            }
            if (a.blockId === block.id && (!a.table || a.table.scope === 'table')) {
                throw new Error(zh ? '选区与已有表格引用重叠' : 'Selection overlaps an existing table reference');
            }
        }
        const rawHtml = tr.outerHTML.length <= 16000 ? tr.outerHTML : undefined;
        return {
            rangeId: docId(), blockId: block.id, leafId: block.id, baseRevision: block.revision,
            start: 0, end: quote.length, quote,
            ...(rawHtml ? { html: rawHtml } : {}),
            table: { scope: 'row', rowIndex, rowCount: grid.rows.length, colCount: grid.colCount, ...(tablePath ? { tablePath } : {}) },
        };
    }
    if (scope === 'col') {
        const colCells = grid.cellsInCol(colIndex);
        if (colCells.length === 0)
            return undefined;
        const quote = colCells.map(c => (c.textContent ?? '').trim()).join(' / ') || (zh ? `表格第 ${colIndex + 1} 列` : `Table column ${colIndex + 1}`);
        for (const a of existing) {
            if (a.blockId === block.id && a.table?.scope === 'col' && a.table.colIndex === colIndex) {
                throw new Error(zh ? `第 ${colIndex + 1} 列已引用` : `Column ${colIndex + 1} already attached`);
            }
            if (a.blockId === block.id && (!a.table || a.table.scope === 'table')) {
                throw new Error(zh ? '选区与已有表格引用重叠' : 'Selection overlaps an existing table reference');
            }
        }
        const colHtml = colCells.map((c, idx) => `<!-- row ${idx + 1} -->${c.outerHTML}`).join('\n');
        const rawHtml = colHtml.length <= 16000 ? colHtml : undefined;
        return {
            rangeId: docId(), blockId: block.id, leafId: block.id, baseRevision: block.revision,
            start: 0, end: quote.length, quote,
            ...(rawHtml ? { html: rawHtml } : {}),
            table: { scope: 'col', colIndex, rowCount: grid.rows.length, colCount: grid.colCount, ...(tablePath ? { tablePath } : {}) },
        };
    }
    // scope === 'cell'
    const entry = grid.grid[rowIndex]?.[colIndex];
    if (!entry)
        return undefined;
    const cell = entry.cell;
    if (block.kind === 'table' && cell.dataset.leaf) {
        const leaf = leaves(block).find(l => l.id === cell.dataset.leaf);
        if (leaf) {
            const quote = leafText(leaf);
            if (!quote.trim())
                return undefined;
            for (const a of existing) {
                if (a.blockId === block.id && a.leafId === leaf.id && a.start < quote.length && a.end > 0) {
                    throw new Error(zh ? '该单元格已引用' : 'Cell already attached');
                }
            }
            return {
                rangeId: docId(), blockId: block.id, leafId: leaf.id, baseRevision: block.revision,
                start: 0, end: quote.length, quote,
                table: { scope: 'cell', rowIndex, colIndex, rowCount: grid.rows.length, colCount: grid.colCount },
            };
        }
    }
    const quote = (cell.textContent ?? '').trim() || (zh ? `第 ${rowIndex + 1} 行第 ${colIndex + 1} 列` : `R${rowIndex + 1}C${colIndex + 1}`);
    const domPath = computeElementLocator(top, cell);
    const rawHtml = cell.outerHTML.length <= 16000 ? cell.outerHTML : undefined;
    return {
        rangeId: docId(), blockId: block.id, leafId: block.id, baseRevision: block.revision,
        start: 0, end: quote.length, quote,
        ...(rawHtml ? { html: rawHtml } : {}),
        domPath,
        table: { scope: 'cell', rowIndex, colIndex, rowCount: grid.rows.length, colCount: grid.colCount, ...(tablePath ? { tablePath } : {}) },
    };
}
/** Build anchors for a picked block or HTML object element (paragraph, heading, list, quote, code, table, card, grid, SVG, etc.). */
export function captureElementAnchors(root, block, el, existing, zh) {
    if (block.kind === 'table') {
        const quote = tableBlockText(block);
        if (!quote.trim())
            return [];
        for (const a of existing) {
            if (a.blockId === block.id && a.leafId === block.id) {
                throw new Error(zh ? '该表格已引用' : 'Table already attached');
            }
        }
        return [{ rangeId: docId(), blockId: block.id, leafId: block.id, baseRevision: block.revision, start: 0, end: quote.length, quote, table: { scope: 'table' } }];
    }
    if (block.kind === 'paragraph' || block.kind === 'heading' || block.kind === 'quote' || block.kind === 'code') {
        const quote = leafText(block.leaf);
        if (!quote.trim())
            return [];
        for (const a of existing) {
            if (a.blockId === block.id && a.leafId === block.leaf.id && a.start < quote.length && a.end > 0) {
                throw new Error(zh ? '该区块已引用或与已有引用重叠' : 'Block already attached or overlaps a reference');
            }
        }
        return [{ rangeId: docId(), blockId: block.id, leafId: block.leaf.id, baseRevision: block.revision, start: 0, end: quote.length, quote }];
    }
    if (block.kind === 'list') {
        const itemEl = el.matches('li[data-leaf]') ? el : el.closest('li[data-leaf]');
        const targetLeaves = itemEl?.dataset.leaf
            ? block.items.filter(item => item.id === itemEl.dataset.leaf)
            : block.items;
        const out = [];
        for (const leaf of targetLeaves) {
            const quote = leafText(leaf);
            if (!quote.trim())
                continue;
            for (const a of existing) {
                if (a.blockId === block.id && a.leafId === leaf.id && a.start < quote.length && a.end > 0) {
                    throw new Error(zh ? '该区块已引用或与已有引用重叠' : 'Block already attached or overlaps a reference');
                }
            }
            out.push({ rangeId: docId(), blockId: block.id, leafId: leaf.id, baseRevision: block.revision, start: 0, end: quote.length, quote });
        }
        return out;
    }
    if (block.kind === 'html') {
        const top = blockElements(root).find(node => node.getAttribute('data-block') === block.id);
        if (!top || !isElement(top) || !top.contains(el))
            return [];
        const text = htmlBlockText(block.html);
        const rawHtml = el.outerHTML.length <= 16000 ? el.outerHTML : undefined;
        const domPath = computeElementLocator(top, el);
        const isTable = el.nodeName.toLowerCase() === 'table';
        if (!text.trim() && (el.nodeName.toLowerCase() === 'svg' || el.querySelector('svg') !== null)) {
            const quote = zh ? '[SVG 图表]' : '[SVG graphic]';
            for (const a of existing) {
                if (a.blockId === block.id && a.leafId === block.id) {
                    throw new Error(zh ? '该图表已引用' : 'Graphic already attached');
                }
            }
            return [{
                    rangeId: docId(), blockId: block.id, leafId: block.id, baseRevision: block.revision,
                    start: 0, end: quote.length, quote, ...(rawHtml ? { html: rawHtml } : {}), domPath,
                }];
        }
        const start = offset(top, el, 0, 0);
        const end = offset(top, el, el.childNodes.length, text.length);
        const quote = text.slice(start, end);
        if (!quote.trim())
            return [];
        for (const a of existing) {
            if (a.blockId !== block.id || a.leafId !== block.id || end <= a.start || start >= a.end)
                continue;
            if (a.start === start && a.end === end)
                throw new Error(zh ? '该区块已引用' : 'Block already attached');
            throw new Error(zh ? '选区与已有引用重叠' : 'Selection overlaps a reference');
        }
        return [{
                rangeId: docId(), blockId: block.id, leafId: block.id, baseRevision: block.revision,
                start, end, quote, ...(rawHtml ? { html: rawHtml } : {}), domPath,
                ...(isTable ? { table: { scope: 'table', ...(domPath.path.length > 0 ? { tablePath: domPath.path } : {}) } } : {}),
            }];
    }
    return [];
}
/** Build a single anchor for a picked HTML object block (table, card, grid, callout, hero, SVG, code, quote, paragraph, heading). */
export function captureElementAnchor(root, block, el, existing, zh) {
    return captureElementAnchors(root, block, el, existing, zh)[0];
}
export const captureTableAnchor = captureElementAnchor;
export function findHighlight(root, blocks, anchor) {
    const block = blocks.find(b => b.id === anchor.blockId);
    if (!block || block.revision !== anchor.baseRevision)
        return;
    const blockEl = Array.from(root.querySelectorAll('[data-block]'))
        .find(node => node.dataset.block === block.id);
    if (anchor.table && blockEl) {
        const tableEl = (anchor.table.tablePath ? resolveElementByPath(blockEl, anchor.table.tablePath) : undefined)
            ?? (blockEl.nodeName.toLowerCase() === 'table' ? blockEl : blockEl.querySelector('table'));
        if (tableEl && tableEl.nodeName.toLowerCase() === 'table') {
            const grid = buildDomTableGrid(tableEl);
            if (anchor.table.scope === 'row' && anchor.table.rowIndex !== undefined) {
                const tr = grid.rows[anchor.table.rowIndex];
                if (tr) {
                    const range = tr.ownerDocument.createRange();
                    range.selectNodeContents(tr);
                    return range;
                }
            }
            else if (anchor.table.scope === 'col' && anchor.table.colIndex !== undefined) {
                const cells = grid.cellsInCol(anchor.table.colIndex);
                if (cells.length > 0) {
                    const range = cells[0].ownerDocument.createRange();
                    range.selectNodeContents(cells[0]);
                    return range;
                }
            }
            else if (anchor.table.scope === 'cell' && anchor.table.rowIndex !== undefined && anchor.table.colIndex !== undefined) {
                const cell = grid.grid[anchor.table.rowIndex]?.[anchor.table.colIndex]?.cell;
                if (cell) {
                    const range = cell.ownerDocument.createRange();
                    range.selectNodeContents(cell);
                    return range;
                }
            }
            else {
                const range = tableEl.ownerDocument.createRange();
                range.selectNodeContents(tableEl);
                return range;
            }
        }
    }
    if (anchor.domPath && blockEl) {
        const target = resolveElementByPath(blockEl, anchor.domPath.path);
        if (target) {
            const range = target.ownerDocument.createRange();
            range.selectNodeContents(target);
            return range;
        }
    }
    if (block.kind === 'table' && anchor.leafId === block.id) {
        if (blockEl) {
            const range = blockEl.ownerDocument.createRange();
            range.selectNodeContents(blockEl);
            return range;
        }
        return;
    }
    if (block.kind === 'html') {
        const text = htmlBlockText(block.html);
        if (anchor.leafId !== block.id || text.slice(anchor.start, anchor.end) !== anchor.quote)
            return;
        if (blockEl)
            return leafRange(blockEl, anchor.start, anchor.end);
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