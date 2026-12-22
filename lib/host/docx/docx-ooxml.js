/**
 * Pure Node.js surgical OOXML engine (`fflate` + `@xmldom/xmldom`).
 *
 * Operates strictly in-place on `word/document.xml` and sibling OPC parts so
 * untouched paragraphs, headers, footers, charts, equations, comments, themes,
 * and styles survive byte-for-byte intact.
 */
import { createHash } from 'node:crypto';
import { unzip, unzipSync, zip, zipSync } from 'fflate';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { A_NS, appendTextWithBreaks, buildOoxmlElements, newParaId, PIC_NS, R_NS, W14_NS, W_NS, WP_NS, XML_NS, } from './docx-template.js';
export const MAX_DOCX_BYTES = 20 * 1024 * 1024;
export const MAX_UNZIPPED_BYTES = 100 * 1024 * 1024;
export const MAX_ZIP_RATIO = 100;
const decoder = new TextDecoder('utf-8', { fatal: false });
const encoder = new TextEncoder();
const serializer = new XMLSerializer();
const PARA_ID_RE = /^[0-9A-Fa-f]{8}$/;
export class DocxError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}
export function parseXmlStrict(xmlText, partName) {
    if (xmlText.includes('\0'))
        throw new DocxError('invalid', `${partName} 包含非法空字符`);
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xmlText)) {
        throw new DocxError('unsafe', `${partName} 包含被禁止的 DOCTYPE/ENTITY 声明`);
    }
    const errors = [];
    const parser = new DOMParser({
        onError: (level, msg) => {
            if (level === 'error' || level === 'fatalError')
                errors.push(String(msg));
        },
    });
    const doc = parser.parseFromString(xmlText, 'application/xml');
    if (errors.length > 0 || !doc.documentElement) {
        throw new DocxError('invalid', `${partName} XML 解析失败：${errors[0] ?? '缺少根节点'}`);
    }
    return doc;
}
export function serializeXml(doc) {
    const raw = serializer.serializeToString(doc);
    return raw.startsWith('<?xml') ? raw : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${raw}`;
}
/** Safely unpack a `.docx` ZIP package with magic-byte, XXE, and zip-bomb checks. */
export function unpackDocx(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
        throw new DocxError('invalid', '不是有效的 .docx 文件');
    }
    if (bytes.length > MAX_DOCX_BYTES) {
        throw new DocxError('too-large', 'Word 文件超出 20 MB 上限');
    }
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new DocxError('invalid', '文件头不是有效的 ZIP/.docx 魔数');
    }
    let parts;
    try {
        parts = unzipSync(bytes);
    }
    catch {
        throw new DocxError('invalid', '无法解压 .docx 归档文件');
    }
    let totalUnzipped = 0;
    for (const [name, data] of Object.entries(parts)) {
        if (name.includes('..') || name.startsWith('/')) {
            throw new DocxError('unsafe', `归档包含非法路径：${name}`);
        }
        totalUnzipped += data.length;
        if (totalUnzipped > MAX_UNZIPPED_BYTES) {
            throw new DocxError('too-large', '解压体积超出 100 MB 安全上限');
        }
    }
    if (bytes.length > 0 && totalUnzipped / bytes.length > MAX_ZIP_RATIO) {
        throw new DocxError('unsafe', '检测到异常压缩比（疑似 Zip Bomb）');
    }
    for (const required of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']) {
        if (!parts[required]) {
            throw new DocxError('invalid', `缺少必需的 OOXML 部件：${required}`);
        }
    }
    return parts;
}
export function directChildren(parent, ns, localName) {
    const out = [];
    for (let child = parent.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === 1) {
            const el = child;
            if (el.localName === localName && (!ns || el.namespaceURI === ns))
                out.push(el);
        }
    }
    return out;
}
export function firstDirectChild(parent, ns, localName) {
    for (let child = parent.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === 1) {
            const el = child;
            if (el.localName === localName && (!ns || el.namespaceURI === ns))
                return el;
        }
    }
    return undefined;
}
export function getParaId(el) {
    const direct = el.getAttributeNS(W14_NS, 'paraId') || el.getAttribute('w14:paraId');
    return direct && PARA_ID_RE.test(direct) && direct !== '00000000' ? direct.toUpperCase() : undefined;
}
/** Ensure `xmlns:w14` is declared and every `<w:p>` has a unique 8-hex `w14:paraId`. */
export function ensureParaIds(xmlDoc) {
    const root = xmlDoc.documentElement;
    if (root && !root.getAttribute('xmlns:w14')) {
        root.setAttribute('xmlns:w14', W14_NS);
    }
    const used = new Set();
    const paras = xmlDoc.getElementsByTagNameNS(W_NS, 'p');
    for (let i = 0; i < paras.length; i++) {
        const p = paras[i];
        const existing = getParaId(p);
        if (existing && !used.has(existing)) {
            used.add(existing);
        }
        else {
            const id = newParaId(used);
            p.setAttributeNS(W14_NS, 'w14:paraId', id);
        }
    }
    return used;
}
export function getBody(xmlDoc) {
    const root = xmlDoc.documentElement;
    if (!root)
        throw new DocxError('invalid', 'word/document.xml 缺少根节点');
    const body = firstDirectChild(root, W_NS, 'body');
    if (!body)
        throw new DocxError('invalid', 'word/document.xml 缺少 <w:body>');
    return body;
}
/** Normalize `xml:space="preserve"` on any `<w:t>` with leading/trailing or repeated spaces. */
function normalizeTextSpaces(xmlDoc) {
    const texts = xmlDoc.getElementsByTagNameNS(W_NS, 't');
    for (let i = 0; i < texts.length; i++) {
        const t = texts[i];
        const v = t.textContent ?? '';
        if (/^\s|\s$|\s{2,}/.test(v)) {
            t.setAttributeNS(XML_NS, 'xml:space', 'preserve');
        }
    }
}
const PRECOMPRESSED_MEDIA_RE = /\.(?:png|jpe?g|webp|gif|mp4|mp3|m4a|zip)$/i;
const ASYNC_ZIP_THRESHOLD = 512 * 1024;
function buildZipInput(parts) {
    const input = {};
    let totalBytes = 0;
    for (const [name, data] of Object.entries(parts)) {
        totalBytes += data.byteLength;
        input[name] = PRECOMPRESSED_MEDIA_RE.test(name) ? [data, { level: 0 }] : [data, { level: 1 }];
    }
    return { input, totalBytes };
}
async function packPartsAsync(parts) {
    const { input, totalBytes } = buildZipInput(parts);
    if (totalBytes <= ASYNC_ZIP_THRESHOLD)
        return zipSync(input);
    return new Promise((resolve, reject) => {
        zip(input, (err, data) => {
            if (err)
                reject(err);
            else
                resolve(data);
        });
    });
}
export async function unpackDocxAsync(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
        throw new DocxError('invalid', '不是有效的 .docx 文件');
    }
    if (bytes.length > MAX_DOCX_BYTES) {
        throw new DocxError('too-large', 'Word 文件超出 20 MB 上限');
    }
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new DocxError('invalid', '文件头不是有效的 ZIP/.docx 魔数');
    }
    if (bytes.byteLength <= ASYNC_ZIP_THRESHOLD)
        return unpackDocx(bytes);
    let parts;
    try {
        parts = await new Promise((resolve, reject) => {
            unzip(bytes, (err, data) => {
                if (err)
                    reject(err);
                else
                    resolve(data);
            });
        });
    }
    catch {
        throw new DocxError('invalid', '无法解压 .docx 归档文件');
    }
    let totalUnzipped = 0;
    for (const [name, data] of Object.entries(parts)) {
        if (name.includes('..') || name.startsWith('/')) {
            throw new DocxError('unsafe', `归档包含非法路径：${name}`);
        }
        totalUnzipped += data.length;
        if (totalUnzipped > MAX_UNZIPPED_BYTES) {
            throw new DocxError('too-large', '解压体积超出 100 MB 安全上限');
        }
    }
    if (bytes.length > 0 && totalUnzipped / bytes.length > MAX_ZIP_RATIO) {
        throw new DocxError('unsafe', '检测到异常压缩比（疑似 Zip Bomb）');
    }
    for (const required of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']) {
        if (!parts[required]) {
            throw new DocxError('invalid', `缺少必需的 OOXML 部件：${required}`);
        }
    }
    return parts;
}
function validateDocxParts(parts, options) {
    for (const required of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']) {
        if (!parts[required])
            throw new DocxError('invalid', `缺少必需部件：${required}`);
    }
    if (!options?.incremental) {
        parseXmlStrict(decoder.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
        parseXmlStrict(decoder.decode(parts['_rels/.rels']), '_rels/.rels');
    }
    const docXml = options?.docXml ?? parseXmlStrict(decoder.decode(parts['word/document.xml']), 'word/document.xml');
    getBody(docXml);
    normalizeTextSpaces(docXml);
    const seenParaIds = new Set();
    const paras = docXml.getElementsByTagNameNS(W_NS, 'p');
    for (let i = 0; i < paras.length; i++) {
        const id = getParaId(paras[i]);
        if (!id)
            throw new DocxError('invalid', '存在缺少有效 w14:paraId 的段落');
        if (seenParaIds.has(id))
            throw new DocxError('invalid', `存在重复的 w14:paraId：${id}`);
        seenParaIds.add(id);
    }
    if (parts['word/_rels/document.xml.rels']) {
        const relsDoc = parseXmlStrict(decoder.decode(parts['word/_rels/document.xml.rels']), 'word/_rels/document.xml.rels');
        const rels = relsDoc.getElementsByTagName('Relationship');
        for (let i = 0; i < rels.length; i++) {
            const rel = rels[i];
            const targetMode = rel.getAttribute('TargetMode');
            if (targetMode === 'External')
                continue;
            const target = rel.getAttribute('Target') ?? '';
            if (target.startsWith('media/')) {
                const partPath = `word/${target}`;
                if (!parts[partPath]) {
                    throw new DocxError('invalid', `悬空媒体关系引用：${partPath}`);
                }
            }
        }
    }
    parts['word/document.xml'] = encoder.encode(serializeXml(docXml));
    return docXml;
}
/**
 * Run the 5 pre-commit OOXML integrity gates before packing:
 * 1. XML well-formedness on core parts
 * 2. Required OPC parts present
 * 3. `word/_rels/document.xml.rels` internal media targets exist in package
 * 4. Unique 8-hex non-zero `w14:paraId` on all paragraphs
 * 5. Size <= 20 MB, no NUL bytes, `xml:space="preserve"` normalized
 */
export function validateAndPackDocx(parts, options) {
    validateDocxParts(parts, options);
    const { input } = buildZipInput(parts);
    const zipped = zipSync(input);
    if (zipped.length > MAX_DOCX_BYTES) {
        throw new DocxError('too-large', '打包后的 .docx 超出 20 MB 上限');
    }
    return zipped;
}
/** Async variant of `validateAndPackDocx` using non-blocking `fflate.zip` for large archives. */
export async function validateAndPackDocxAsync(parts, options) {
    validateDocxParts(parts, options);
    const zipped = await packPartsAsync(parts);
    if (zipped.length > MAX_DOCX_BYTES) {
        throw new DocxError('too-large', '打包后的 .docx 超出 20 MB 上限');
    }
    return zipped;
}
/** Extract visible flat text of a `<w:p>` (matching projection offsets: `<w:br/>` -> `\n`, `<w:tab/>` -> `\t`). */
export function paragraphFlatText(para) {
    let out = '';
    for (let child = para.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.localName === 'r' && el.namespaceURI === W_NS) {
            out += runFlatText(el);
        }
        else if (el.localName === 'hyperlink' && el.namespaceURI === W_NS) {
            for (const r of directChildren(el, W_NS, 'r'))
                out += runFlatText(r);
        }
    }
    return out;
}
function runFlatText(run) {
    let out = '';
    for (let child = run.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.namespaceURI !== W_NS)
            continue;
        if (el.localName === 't')
            out += el.textContent ?? '';
        else if (el.localName === 'br' || el.localName === 'cr')
            out += '\n';
        else if (el.localName === 'tab')
            out += '\t';
    }
    return out;
}
function collectRunSpans(para) {
    const spans = [];
    let offset = 0;
    const visitRun = (run, parent) => {
        const text = runFlatText(run);
        if (text.length === 0)
            return;
        spans.push({ run, parent, text, start: offset, end: offset + text.length });
        offset += text.length;
    };
    for (let child = para.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.localName === 'r' && el.namespaceURI === W_NS)
            visitRun(el, para);
        else if (el.localName === 'hyperlink' && el.namespaceURI === W_NS) {
            for (const r of directChildren(el, W_NS, 'r'))
                visitRun(r, el);
        }
    }
    return spans;
}
function cloneRunWithText(xmlDoc, templateRun, text) {
    const newRun = xmlDoc.createElementNS(W_NS, 'w:r');
    const rPr = templateRun ? firstDirectChild(templateRun, W_NS, 'rPr') : undefined;
    if (rPr)
        newRun.appendChild(rPr.cloneNode(true));
    appendTextWithBreaks(xmlDoc, newRun, text);
    return newRun;
}
/**
 * Surgical cross-run UTF-16 text splice on a single `<w:p>`.
 * Preserves `<w:pPr>`, untouched runs, boundary run `<w:rPr>`, and inherits the
 * first matched run's `<w:rPr>` onto the replacement run.
 */
export function spliceParagraphText(xmlDoc, para, start, end, expectedQuote, replacement) {
    const full = paragraphFlatText(para);
    if (start < 0 || end < start || end > full.length || full.slice(start, end) !== expectedQuote) {
        throw new DocxError('stale', '段落原文已变化，无法安全定位替换区间');
    }
    if (start === end && replacement.length === 0)
        return;
    const spans = collectRunSpans(para);
    if (spans.length === 0) {
        const r = cloneRunWithText(xmlDoc, undefined, replacement);
        para.appendChild(r);
        return;
    }
    const covered = spans.filter(s => s.end > start && s.start < end);
    if (covered.length === 0) {
        const anchor = spans.at(-1);
        const r = cloneRunWithText(xmlDoc, anchor.run, replacement);
        anchor.parent.insertBefore(r, anchor.run.nextSibling);
        return;
    }
    const first = covered[0];
    const last = covered.at(-1);
    const prefixText = start > first.start ? first.text.slice(0, start - first.start) : '';
    const suffixText = end < last.end ? last.text.slice(end - last.start) : '';
    const insertParent = first.parent;
    const refNode = first.run;
    if (prefixText.length > 0) {
        insertParent.insertBefore(cloneRunWithText(xmlDoc, first.run, prefixText), refNode);
    }
    if (replacement.length > 0) {
        insertParent.insertBefore(cloneRunWithText(xmlDoc, first.run, replacement), refNode);
    }
    if (suffixText.length > 0) {
        const suffixRun = cloneRunWithText(xmlDoc, last.run, suffixText);
        if (last.parent === insertParent) {
            insertParent.insertBefore(suffixRun, refNode);
        }
        else {
            last.parent.insertBefore(suffixRun, last.run.nextSibling);
        }
    }
    for (const span of covered) {
        span.parent.removeChild(span.run);
    }
}
/** Replace the entire visible text of a paragraph while keeping its `<w:pPr>` and first run's `<w:rPr>`. */
export function replaceParagraphText(xmlDoc, para, replacement) {
    const full = paragraphFlatText(para);
    spliceParagraphText(xmlDoc, para, 0, full.length, full, replacement);
}
/** Build a `paraId -> <w:p>` index map once for O(1) lookup across multi-edit turns. */
export function indexParagraphsById(xmlDoc) {
    const map = new Map();
    const paras = xmlDoc.getElementsByTagNameNS(W_NS, 'p');
    for (let i = 0; i < paras.length; i++) {
        const p = paras[i];
        const id = getParaId(p);
        if (id && !map.has(id))
            map.set(id, p);
    }
    return map;
}
/** Find a `<w:p>` anywhere inside `word/document.xml` by its `w14:paraId`. */
export function findParagraphById(xmlDoc, paraId, index) {
    const target = paraId.toUpperCase();
    if (index)
        return index.get(target);
    const paras = xmlDoc.getElementsByTagNameNS(W_NS, 'p');
    for (let i = 0; i < paras.length; i++) {
        const p = paras[i];
        if (getParaId(p) === target)
            return p;
    }
    return undefined;
}
/** Deterministic table ID derived from its first cell's `w14:paraId`. */
export function tableBlockId(tbl, fallbackIndex) {
    const firstP = tbl.getElementsByTagNameNS(W_NS, 'p')[0];
    const id = firstP ? getParaId(firstP) : undefined;
    return id ? `tbl-${id}` : `tbl-${fallbackIndex + 1}`;
}
export function findTableById(xmlDoc, tblId) {
    const body = getBody(xmlDoc);
    const tables = directChildren(body, W_NS, 'tbl');
    for (let i = 0; i < tables.length; i++) {
        if (tableBlockId(tables[i], i) === tblId)
            return tables[i];
    }
    return undefined;
}
function cellSpan(tc) {
    const tcPr = firstDirectChild(tc, W_NS, 'tcPr');
    if (!tcPr)
        return 1;
    const gs = firstDirectChild(tcPr, W_NS, 'gridSpan');
    const val = gs?.getAttributeNS(W_NS, 'val') ?? gs?.getAttribute('w:val');
    const n = val ? Number.parseInt(val, 10) : 1;
    return Number.isFinite(n) && n > 0 ? n : 1;
}
function hasVMerge(tc) {
    const tcPr = firstDirectChild(tc, W_NS, 'tcPr');
    return tcPr ? firstDirectChild(tcPr, W_NS, 'vMerge') !== undefined : false;
}
/** Update a row, column, or single cell in a `<w:tbl>` while preserving `<w:tcPr>` borders & shading. */
export function updateTableCells(xmlDoc, tbl, scope, coords, values) {
    const trs = directChildren(tbl, W_NS, 'tr');
    if (scope === 'cell') {
        const tr = trs[coords.rowIndex ?? -1];
        if (!tr)
            throw new DocxError('missing', '目标表格行不存在');
        const tcs = directChildren(tr, W_NS, 'tc');
        const tc = tcs[coords.colIndex ?? -1];
        if (!tc)
            throw new DocxError('missing', '目标单元格不存在');
        const p = firstDirectChild(tc, W_NS, 'p');
        if (!p)
            throw new DocxError('invalid', '目标单元格缺少段落节点');
        replaceParagraphText(xmlDoc, p, values[0] ?? '');
        return;
    }
    if (scope === 'row') {
        const tr = trs[coords.rowIndex ?? -1];
        if (!tr)
            throw new DocxError('missing', '目标表格行不存在');
        const tcs = directChildren(tr, W_NS, 'tc');
        if (tcs.length !== values.length) {
            throw new DocxError('invalid', `整行替换单元格数量不匹配：期望 ${tcs.length}，实际收到 ${values.length}`);
        }
        tcs.forEach((tc, idx) => {
            const p = firstDirectChild(tc, W_NS, 'p');
            if (p)
                replaceParagraphText(xmlDoc, p, values[idx]);
        });
        return;
    }
    // Column update: reject merged cells that would shift logical columns
    const targetCol = coords.colIndex ?? -1;
    if (targetCol < 0)
        throw new DocxError('invalid', '缺少列索引');
    if (trs.length !== values.length) {
        throw new DocxError('invalid', `整列替换单元格数量不匹配：表格共 ${trs.length} 行，实际收到 ${values.length} 项`);
    }
    const targetCells = [];
    for (const tr of trs) {
        const tcs = directChildren(tr, W_NS, 'tc');
        let col = 0;
        let matched;
        for (const tc of tcs) {
            const span = cellSpan(tc);
            if (col === targetCol) {
                if (span > 1 || hasVMerge(tc)) {
                    throw new DocxError('invalid', '该列存在跨行或跨列合并单元格，请改为按单元格或整表替换');
                }
                matched = tc;
                break;
            }
            col += span;
        }
        if (!matched)
            throw new DocxError('invalid', '该列存在合并单元格错位，请改为按单元格替换');
        targetCells.push(matched);
    }
    targetCells.forEach((tc, idx) => {
        const p = firstDirectChild(tc, W_NS, 'p');
        if (p)
            replaceParagraphText(xmlDoc, p, values[idx]);
    });
}
function insertBeforeFirst(parent, node, afterLocalNames) {
    const afterSet = new Set(afterLocalNames);
    for (let child = parent.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === 1 && child.namespaceURI === W_NS && afterSet.has(child.localName ?? '')) {
            parent.insertBefore(node, child);
            return;
        }
    }
    parent.appendChild(node);
}
function trimDocxRun(run, keepStart, keepEnd) {
    let pos = 0;
    for (let child = run.firstChild; child;) {
        const next = child.nextSibling;
        if (child.nodeType === 1) {
            const el = child;
            if (el.namespaceURI === W_NS && el.localName === 't') {
                const text = el.textContent ?? '';
                const start = pos;
                const end = pos + text.length;
                const sliceStart = Math.max(0, keepStart - start);
                const sliceEnd = Math.min(text.length, keepEnd - start);
                if (sliceEnd <= sliceStart)
                    run.removeChild(el);
                else
                    el.textContent = text.slice(sliceStart, sliceEnd);
                pos = end;
            }
            else if (el.namespaceURI === W_NS && (el.localName === 'br' || el.localName === 'cr' || el.localName === 'tab')) {
                if (pos < keepStart || pos >= keepEnd)
                    run.removeChild(el);
                pos += 1;
            }
        }
        child = next;
    }
}
function splitDocxParagraphAt(para, offset) {
    let pos = 0;
    for (let child = para.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.localName === 'r' && el.namespaceURI === W_NS) {
            const text = runFlatText(el);
            if (pos < offset && offset < pos + text.length) {
                const clone = el.cloneNode(true);
                trimDocxRun(el, 0, offset - pos);
                trimDocxRun(clone, offset - pos, text.length);
                para.insertBefore(clone, el.nextSibling);
                return;
            }
            pos += text.length;
        }
        else if (el.localName === 'hyperlink' && el.namespaceURI === W_NS) {
            for (const r of directChildren(el, W_NS, 'r'))
                pos += runFlatText(r).length;
        }
    }
}
/** Apply paragraph & run style tweaks in-place on a `<w:p>`. */
export function applyStyleToParagraph(xmlDoc, para, style, range) {
    let pPr = firstDirectChild(para, W_NS, 'pPr');
    if (!pPr && (style.headingLevel !== undefined || style.align !== undefined || style.background !== undefined)) {
        pPr = xmlDoc.createElementNS(W_NS, 'w:pPr');
        para.insertBefore(pPr, para.firstChild);
    }
    if (pPr && style.background !== undefined) {
        const existing = firstDirectChild(pPr, W_NS, 'shd');
        if (existing)
            pPr.removeChild(existing);
        const shd = xmlDoc.createElementNS(W_NS, 'w:shd');
        shd.setAttributeNS(W_NS, 'w:val', 'clear');
        shd.setAttributeNS(W_NS, 'w:color', 'auto');
        shd.setAttributeNS(W_NS, 'w:fill', style.background.replace(/^#/, '').toUpperCase());
        insertBeforeFirst(pPr, shd, ['tabs', 'suppressAutoHyphens', 'kinsoku', 'wordWrap', 'overflowPunct', 'spacing', 'ind', 'contextualSpacing', 'jc', 'outlineLvl', 'rPr', 'sectPr']);
    }
    if (pPr && style.headingLevel !== undefined) {
        const existing = firstDirectChild(pPr, W_NS, 'pStyle');
        if (existing)
            pPr.removeChild(existing);
        if (style.headingLevel > 0) {
            const pStyle = xmlDoc.createElementNS(W_NS, 'w:pStyle');
            pStyle.setAttributeNS(W_NS, 'w:val', `Heading${style.headingLevel}`);
            pPr.insertBefore(pStyle, pPr.firstChild);
        }
    }
    if (pPr && style.align !== undefined) {
        const existing = firstDirectChild(pPr, W_NS, 'jc');
        if (existing)
            pPr.removeChild(existing);
        const jc = xmlDoc.createElementNS(W_NS, 'w:jc');
        jc.setAttributeNS(W_NS, 'w:val', style.align === 'justify' ? 'both' : style.align);
        pPr.appendChild(jc);
    }
    const hasRunStyle = style.bold !== undefined || style.italic !== undefined || style.underline !== undefined
        || style.color !== undefined || style.highlight !== undefined || style.fontSize !== undefined;
    if (!hasRunStyle)
        return;
    const full = paragraphFlatText(para);
    const partial = range !== undefined && !(range.start === 0 && range.end === full.length);
    if (partial) {
        if (range.start < 0 || range.end < range.start || range.end > full.length || full.slice(range.start, range.end) !== range.quote) {
            throw new DocxError('stale', '段落原文已变化，无法安全定位样式区间');
        }
        splitDocxParagraphAt(para, range.end);
        splitDocxParagraphAt(para, range.start);
    }
    let pos = 0;
    const styleRuns = [];
    for (let child = para.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.localName === 'r' && el.namespaceURI === W_NS) {
            const text = runFlatText(el);
            styleRuns.push({ run: el, start: pos, end: pos + text.length });
            pos += text.length;
        }
        else if (el.localName === 'hyperlink' && el.namespaceURI === W_NS) {
            for (const r of directChildren(el, W_NS, 'r'))
                pos += runFlatText(r).length;
        }
    }
    for (const item of styleRuns) {
        const r = item.run;
        if (partial && (item.end <= range.start || item.start >= range.end))
            continue;
        let rPr = firstDirectChild(r, W_NS, 'rPr');
        if (!rPr) {
            rPr = xmlDoc.createElementNS(W_NS, 'w:rPr');
            r.insertBefore(rPr, r.firstChild);
        }
        const toggleBool = (tag, val) => {
            if (val === undefined)
                return;
            const cur = firstDirectChild(rPr, W_NS, tag);
            if (cur)
                rPr.removeChild(cur);
            if (val)
                rPr.appendChild(xmlDoc.createElementNS(W_NS, `w:${tag}`));
        };
        toggleBool('b', style.bold);
        toggleBool('i', style.italic);
        if (style.underline !== undefined) {
            const cur = firstDirectChild(rPr, W_NS, 'u');
            if (cur)
                rPr.removeChild(cur);
            if (style.underline) {
                const u = xmlDoc.createElementNS(W_NS, 'w:u');
                u.setAttributeNS(W_NS, 'w:val', 'single');
                rPr.appendChild(u);
            }
        }
        if (style.color !== undefined) {
            const cur = firstDirectChild(rPr, W_NS, 'color');
            if (cur)
                rPr.removeChild(cur);
            const c = xmlDoc.createElementNS(W_NS, 'w:color');
            c.setAttributeNS(W_NS, 'w:val', style.color.replace(/^#/, '').toUpperCase());
            rPr.appendChild(c);
        }
        if (style.highlight !== undefined) {
            const cur = firstDirectChild(rPr, W_NS, 'highlight');
            if (cur)
                rPr.removeChild(cur);
            const h = xmlDoc.createElementNS(W_NS, 'w:highlight');
            h.setAttributeNS(W_NS, 'w:val', style.highlight);
            rPr.appendChild(h);
        }
        if (style.fontSize !== undefined) {
            for (const tag of ['sz', 'szCs']) {
                const cur = firstDirectChild(rPr, W_NS, tag);
                if (cur)
                    rPr.removeChild(cur);
                const el = xmlDoc.createElementNS(W_NS, `w:${tag}`);
                el.setAttributeNS(W_NS, 'w:val', String(Math.round(style.fontSize * 2)));
                rPr.appendChild(el);
            }
        }
    }
}
/** Apply cell shading (`background`) and paragraph/run styles to a table cell, row, column, or whole table. */
export function applyStyleToTableCells(xmlDoc, tbl, scope, coords, style) {
    const trs = directChildren(tbl, W_NS, 'tr');
    const cells = [];
    if (scope === 'table') {
        for (const tr of trs)
            cells.push(...directChildren(tr, W_NS, 'tc'));
    }
    else if (scope === 'row') {
        const tr = trs[coords.rowIndex ?? -1];
        if (!tr)
            throw new DocxError('missing', '目标表格行不存在');
        cells.push(...directChildren(tr, W_NS, 'tc'));
    }
    else if (scope === 'cell') {
        const tr = trs[coords.rowIndex ?? -1];
        const tc = tr ? directChildren(tr, W_NS, 'tc')[coords.colIndex ?? -1] : undefined;
        if (!tc)
            throw new DocxError('missing', '目标单元格不存在');
        cells.push(tc);
    }
    else if (scope === 'col') {
        const targetCol = coords.colIndex ?? -1;
        if (targetCol < 0)
            throw new DocxError('invalid', '缺少列索引');
        for (const tr of trs) {
            let col = 0;
            for (const tc of directChildren(tr, W_NS, 'tc')) {
                const span = cellSpan(tc);
                if (col === targetCol) {
                    cells.push(tc);
                    break;
                }
                col += span;
            }
        }
    }
    const highlightToFill = {
        yellow: 'FFF2CC', darkYellow: 'FFF2CC',
        green: 'E2EFDA', darkGreen: 'E2EFDA',
        cyan: 'D9E1F2', darkCyan: 'D9E1F2',
        blue: 'DDEBF7', darkBlue: 'DDEBF7',
        red: 'FCE4D6', darkRed: 'FCE4D6',
        magenta: 'F8CBAD', darkMagenta: 'F8CBAD',
        lightGray: 'EDEDED', darkGray: 'D9D9D9',
    };
    const fillHex = style.background ?? (style.highlight ? highlightToFill[style.highlight] : undefined);
    for (const tc of cells) {
        if (fillHex) {
            let tcPr = firstDirectChild(tc, W_NS, 'tcPr');
            if (!tcPr) {
                tcPr = xmlDoc.createElementNS(W_NS, 'w:tcPr');
                tc.insertBefore(tcPr, tc.firstChild);
            }
            const existing = firstDirectChild(tcPr, W_NS, 'shd');
            if (existing)
                tcPr.removeChild(existing);
            const shd = xmlDoc.createElementNS(W_NS, 'w:shd');
            shd.setAttributeNS(W_NS, 'w:val', 'clear');
            shd.setAttributeNS(W_NS, 'w:color', 'auto');
            shd.setAttributeNS(W_NS, 'w:fill', fillHex.replace(/^#/, '').toUpperCase());
            // OOXML CT_TcPr order: shd precedes noWrap / tcMar / textDirection / tcFitText / vAlign / hideMark
            insertBeforeFirst(tcPr, shd, ['noWrap', 'tcMar', 'textDirection', 'tcFitText', 'vAlign', 'hideMark', 'tcPrChange']);
        }
        const { background: _bg, ...paraStyle } = style;
        for (const p of directChildren(tc, W_NS, 'p')) {
            applyStyleToParagraph(xmlDoc, p, paraStyle);
        }
    }
}
/** Add an image binary into `word/media/*` and wire its relationship + Content_Types entry. */
export function registerImageInPackage(parts, imageBytes, mime) {
    const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpeg' : 'webp';
    const hash = createHash('sha256').update(imageBytes).digest('hex').slice(0, 16);
    const fileName = `img-${hash}.${ext}`;
    const target = `media/${fileName}`;
    parts[`word/${target}`] = imageBytes;
    // Ensure Content_Types has extension
    const ctDoc = parseXmlStrict(decoder.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
    const defaults = ctDoc.getElementsByTagName('Default');
    let hasExt = false;
    for (let i = 0; i < defaults.length; i++) {
        if ((defaults[i].getAttribute('Extension') ?? '').toLowerCase() === ext) {
            hasExt = true;
            break;
        }
    }
    if (!hasExt) {
        const def = ctDoc.createElementNS('http://schemas.openxmlformats.org/package/2006/content-types', 'Default');
        def.setAttribute('Extension', ext);
        def.setAttribute('ContentType', mime);
        ctDoc.documentElement?.appendChild(def);
        parts['[Content_Types].xml'] = encoder.encode(serializeXml(ctDoc));
    }
    // Add or reuse Relationship in word/_rels/document.xml.rels
    const relsXml = parts['word/_rels/document.xml.rels']
        ? decoder.decode(parts['word/_rels/document.xml.rels'])
        : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;
    const relsDoc = parseXmlStrict(relsXml, 'word/_rels/document.xml.rels');
    const rels = relsDoc.getElementsByTagName('Relationship');
    let maxId = 0;
    for (let i = 0; i < rels.length; i++) {
        const rel = rels[i];
        if (rel.getAttribute('Target') === target) {
            return { rId: rel.getAttribute('Id'), target };
        }
        const m = /^rId(\d+)$/.exec(rel.getAttribute('Id') ?? '');
        if (m)
            maxId = Math.max(maxId, Number.parseInt(m[1], 10));
    }
    const rId = `rId${maxId + 1}`;
    const relEl = relsDoc.createElementNS('http://schemas.openxmlformats.org/package/2006/relationships', 'Relationship');
    relEl.setAttribute('Id', rId);
    relEl.setAttribute('Type', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image');
    relEl.setAttribute('Target', target);
    relsDoc.documentElement?.appendChild(relEl);
    parts['word/_rels/document.xml.rels'] = encoder.encode(serializeXml(relsDoc));
    return { rId, target };
}
/** Replace the image binary & alt inside an existing image paragraph without disturbing surrounding layout. */
export function replaceImageInParagraph(parts, para, imageBytes, mime, options) {
    const blips = para.getElementsByTagNameNS(A_NS, 'blip');
    if (blips.length === 0)
        throw new DocxError('missing', '目标段落不包含可替换的图片节点');
    const { rId } = registerImageInPackage(parts, imageBytes, mime);
    blips[0].setAttributeNS(R_NS, 'r:embed', rId);
    if (options?.alt !== undefined) {
        const docPrs = para.getElementsByTagNameNS(WP_NS, 'docPr');
        if (docPrs[0])
            docPrs[0].setAttribute('descr', options.alt);
        const cNvPrs = para.getElementsByTagNameNS(PIC_NS, 'cNvPr');
        if (cNvPrs[0])
            cNvPrs[0].setAttribute('descr', options.alt);
    }
    if (options?.widthPx && options?.heightPx) {
        const cx = Math.round(options.widthPx * 9525);
        const cy = Math.round(options.heightPx * 9525);
        const extents = para.getElementsByTagNameNS(WP_NS, 'extent');
        if (extents[0]) {
            extents[0].setAttribute('cx', String(cx));
            extents[0].setAttribute('cy', String(cy));
        }
        const exts = para.getElementsByTagNameNS(A_NS, 'ext');
        if (exts[0]) {
            exts[0].setAttribute('cx', String(cx));
            exts[0].setAttribute('cy', String(cy));
        }
    }
}
/** Insert structured blocks before/after a target node or at the end of `<w:body>` (before `<w:sectPr>`). */
export async function insertBlocksInBody(xmlDoc, position, anchorNode, blocks, helpers) {
    const body = getBody(xmlDoc);
    const sectPr = firstDirectChild(body, W_NS, 'sectPr');
    let refNode;
    if (position === 'end') {
        refNode = sectPr ?? null;
    }
    else {
        if (!anchorNode || anchorNode.parentNode !== body) {
            throw new DocxError('missing', '插入目标节点不在文档主体中');
        }
        refNode = position === 'before' ? anchorNode : anchorNode.nextSibling;
    }
    for (const block of blocks) {
        const elements = await buildOoxmlElements(xmlDoc, block, helpers);
        for (const el of elements) {
            body.insertBefore(el, refNode);
        }
    }
}
/** Replace the entire `<w:body>` content (preserving `<w:sectPr>` page setup & headers/footers). */
export async function replaceBodyWithBlocks(xmlDoc, blocks, helpers) {
    const body = getBody(xmlDoc);
    const sectPr = firstDirectChild(body, W_NS, 'sectPr');
    const toRemove = [];
    for (let child = body.firstChild; child; child = child.nextSibling) {
        if (child !== sectPr)
            toRemove.push(child);
    }
    for (const node of toRemove)
        body.removeChild(node);
    for (const block of blocks) {
        const elements = await buildOoxmlElements(xmlDoc, block, helpers);
        for (const el of elements) {
            body.insertBefore(el, sectPr ?? null);
        }
    }
}
//# sourceMappingURL=docx-ooxml.js.map