/**
 * Pure Node.js surgical PresentationML / DrawingML OOXML engine (`fflate` + `@xmldom/xmldom`).
 *
 * Preserves untouched slide masters, layouts, themes, charts, SmartArt,
 * animations, transitions, and media byte-for-byte. Only touched DOM nodes
 * are mutated, and every write passes 6 OPC/XML integrity gates before packing.
 */
import { createHash } from 'node:crypto';
import { unzip, unzipSync, zip, zipSync } from 'fflate';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { buildNotesSlideXml, buildSlideRelsXml } from './pptx-template.js';
export const P_NS = 'http://schemas.openxmlformats.org/presentationml/2006/main';
export const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
export const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export const CT_NS = 'http://schemas.openxmlformats.org/package/2006/content-types';
export const PKG_REL_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';
export const C_NS = 'http://schemas.openxmlformats.org/drawingml/2006/chart';
export const DGM_NS = 'http://schemas.openxmlformats.org/drawingml/2006/diagram';
export const REL_SLIDE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide';
export const REL_LAYOUT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout';
export const REL_NOTES = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide';
export const REL_IMAGE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image';
const MAX_ZIP_BYTES = 20 * 1024 * 1024;
const MAX_PACK_BYTES = 25 * 1024 * 1024;
const MAX_UNCOMPRESSED_BYTES = 100 * 1024 * 1024;
const MAX_ENTRIES = 2000;
const MAX_RATIO = 100;
const MANDATORY_PARTS = [
    '[Content_Types].xml',
    '_rels/.rels',
    'ppt/presentation.xml',
    'ppt/_rels/presentation.xml.rels',
];
const dec = new TextDecoder();
const enc = new TextEncoder();
export class PptxError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = 'PptxError';
    }
}
/** Resolve an OPC relationship target relative to a part path (e.g. `ppt/slides/slide1.xml`). */
export function resolvePartTarget(basePartPath, target) {
    const cleanTarget = target.replaceAll('\\', '/');
    if (cleanTarget.startsWith('/'))
        return cleanTarget.slice(1);
    const dir = basePartPath.includes('/') ? basePartPath.slice(0, basePartPath.lastIndexOf('/')) : '';
    const parts = dir ? dir.split('/') : [];
    for (const seg of cleanTarget.split('/')) {
        if (!seg || seg === '.')
            continue;
        if (seg === '..')
            parts.pop();
        else
            parts.push(seg);
    }
    return parts.join('/');
}
export function relsPathFor(partPath) {
    const slash = partPath.lastIndexOf('/');
    if (slash < 0)
        return `_rels/${partPath}.rels`;
    return `${partPath.slice(0, slash)}/_rels/${partPath.slice(slash + 1)}.rels`;
}
export function attr(el, ns, local, prefixed) {
    return el.getAttributeNS(ns, local) || el.getAttribute(prefixed) || el.getAttribute(local) || '';
}
export function directChildren(parent, ns, localName) {
    const out = [];
    for (let c = parent.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1) {
            const el = c;
            if (el.localName === localName && (!ns || el.namespaceURI === ns))
                out.push(el);
        }
    }
    return out;
}
export function firstDirectChild(parent, ns, localName) {
    for (let c = parent.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1) {
            const el = c;
            if (el.localName === localName && (!ns || el.namespaceURI === ns))
                return el;
        }
    }
    return undefined;
}
function insertBeforeFirst(parent, node, afterLocalNames) {
    const after = new Set(afterLocalNames);
    for (let c = parent.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1 && after.has(c.localName ?? '')) {
            parent.insertBefore(node, c);
            return;
        }
    }
    parent.appendChild(node);
}
/** Parse XML strictly, rejecting DOCTYPE/ENTITY (XXE) and syntax errors. */
export function parseXmlStrict(xml, label = 'xml') {
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml)) {
        throw new PptxError('invalid', `${label} 含有不安全的 DTD/ENTITY 声明。`);
    }
    const errors = [];
    const parser = new DOMParser({
        onError: (level, msg) => {
            if (level === 'error' || level === 'fatalError')
                errors.push(msg);
        },
    });
    const doc = parser.parseFromString(xml, 'application/xml');
    if (errors.length > 0 || !doc.documentElement) {
        throw new PptxError('invalid', `${label} XML 解析失败：${errors[0] ?? '缺少根节点'}`);
    }
    return doc;
}
const sharedSerializer = new XMLSerializer();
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
function packPartsSync(parts) {
    const { input } = buildZipInput(parts);
    return zipSync(input);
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
export async function unpackPptxAsync(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
        throw new PptxError('invalid', '文件不是有效的 PPTX 压缩包。');
    }
    if (bytes.length > MAX_ZIP_BYTES) {
        throw new PptxError('too-large', 'PPTX 文件超过 20 MB 限制。');
    }
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
        throw new PptxError('invalid', '文件魔数不匹配，请上传有效的 .pptx 文件。');
    }
    if (bytes.byteLength <= ASYNC_ZIP_THRESHOLD)
        return unpackPptx(bytes);
    let entries = 0;
    let totalUncompressed = 0;
    let rawParts;
    try {
        rawParts = await new Promise((resolve, reject) => {
            unzip(bytes, {
                filter(file) {
                    entries++;
                    if (entries > MAX_ENTRIES)
                        throw new PptxError('too-large', `PPTX 包内文件数超过上限（${MAX_ENTRIES}）。`);
                    totalUncompressed += file.originalSize || 0;
                    if (totalUncompressed > MAX_UNCOMPRESSED_BYTES)
                        throw new PptxError('too-large', 'PPTX 解压后体积超过 100 MB 安全上限。');
                    return true;
                },
            }, (err, data) => {
                if (err)
                    reject(err);
                else
                    resolve(data);
            });
        });
    }
    catch (err) {
        if (err instanceof PptxError)
            throw err;
        throw new PptxError('invalid', 'PPTX ZIP 解压失败，文件可能已损坏。');
    }
    const actualTotal = Object.values(rawParts).reduce((sum, buf) => sum + buf.byteLength, 0);
    if (actualTotal > MAX_UNCOMPRESSED_BYTES) {
        throw new PptxError('too-large', 'PPTX 解压后体积超过 100 MB 安全上限。');
    }
    if (bytes.length > 0 && actualTotal / bytes.length > MAX_RATIO && actualTotal > 1024 * 1024) {
        throw new PptxError('too-large', 'PPTX 压缩比异常，已触发安全拦截。');
    }
    const normalized = {};
    for (const [k, v] of Object.entries(rawParts)) {
        const clean = k.replace(/^\/+/, '');
        if (!clean || clean.includes('..') || clean.endsWith('/'))
            continue;
        normalized[clean] = v;
    }
    for (const req of MANDATORY_PARTS) {
        if (!normalized[req]) {
            throw new PptxError('invalid', `PPTX 缺少必备部件：${req}`);
        }
    }
    return normalized;
}
export function serializeXml(doc) {
    return sharedSerializer.serializeToString(doc);
}
/** Safely unpack a `.pptx` ZIP archive with magic-byte and zip-bomb guards. */
export function unpackPptx(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
        throw new PptxError('invalid', '文件不是有效的 PPTX 压缩包。');
    }
    if (bytes.length > MAX_ZIP_BYTES) {
        throw new PptxError('too-large', 'PPTX 文件超过 20 MB 限制。');
    }
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
        throw new PptxError('invalid', '文件魔数不匹配，请上传有效的 .pptx 文件。');
    }
    let entries = 0;
    let totalUncompressed = 0;
    let rawParts;
    try {
        rawParts = unzipSync(bytes, {
            filter(file) {
                entries++;
                if (entries > MAX_ENTRIES) {
                    throw new PptxError('too-large', `PPTX 包内文件数超过上限（${MAX_ENTRIES}）。`);
                }
                totalUncompressed += file.originalSize || 0;
                if (totalUncompressed > MAX_UNCOMPRESSED_BYTES) {
                    throw new PptxError('too-large', 'PPTX 解压后体积超过 100 MB 安全上限。');
                }
                return true;
            },
        });
    }
    catch (err) {
        if (err instanceof PptxError)
            throw err;
        throw new PptxError('invalid', 'PPTX ZIP 解压失败，文件可能已损坏。');
    }
    const actualTotal = Object.values(rawParts).reduce((sum, buf) => sum + buf.byteLength, 0);
    if (actualTotal > MAX_UNCOMPRESSED_BYTES) {
        throw new PptxError('too-large', 'PPTX 解压后体积超过 100 MB 安全上限。');
    }
    if (bytes.length > 0 && actualTotal / bytes.length > MAX_RATIO && actualTotal > 1024 * 1024) {
        throw new PptxError('too-large', 'PPTX 压缩比异常，已触发安全拦截。');
    }
    const parts = {};
    for (const [k, v] of Object.entries(rawParts)) {
        parts[k.replaceAll('\\', '/')] = v;
    }
    for (const required of MANDATORY_PARTS) {
        if (!parts[required]) {
            throw new PptxError('invalid', `PPTX 缺少必备部件：${required}`);
        }
    }
    return parts;
}
export function rootOf(doc) {
    const el = doc.documentElement;
    if (!el)
        throw new PptxError('invalid', 'XML 缺少根节点。');
    return el;
}
function parseRelsMap(parts, relsFile) {
    const map = new Map();
    const raw = parts[relsFile];
    if (!raw)
        return map;
    const doc = parseXmlStrict(dec.decode(raw), relsFile);
    const rels = doc.getElementsByTagNameNS(PKG_REL_NS, 'Relationship');
    for (let i = 0; i < rels.length; i++) {
        const el = rels[i];
        const id = el.getAttribute('Id') ?? '';
        const type = el.getAttribute('Type') ?? '';
        const target = el.getAttribute('Target') ?? '';
        const mode = el.getAttribute('TargetMode') ?? '';
        if (id && target) {
            map.set(id, { type, target, external: mode === 'External' });
        }
    }
    return map;
}
function nextRelId(relsDoc) {
    const rels = relsDoc.getElementsByTagNameNS(PKG_REL_NS, 'Relationship');
    let max = 0;
    for (let i = 0; i < rels.length; i++) {
        const m = /^rId(\d+)$/.exec(rels[i].getAttribute('Id') ?? '');
        if (m)
            max = Math.max(max, Number.parseInt(m[1], 10));
    }
    return `rId${max + 1}`;
}
function ensureContentTypeDefault(parts, ext, contentType) {
    const ctDoc = parseXmlStrict(dec.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
    const root = rootOf(ctDoc);
    const lower = ext.toLowerCase();
    const defaults = directChildren(root, CT_NS, 'Default');
    if (defaults.some(d => (d.getAttribute('Extension') ?? '').toLowerCase() === lower))
        return;
    const el = ctDoc.createElementNS(CT_NS, 'Default');
    el.setAttribute('Extension', lower);
    el.setAttribute('ContentType', contentType);
    root.appendChild(el);
    parts['[Content_Types].xml'] = enc.encode(serializeXml(ctDoc));
}
function upsertContentTypeOverride(parts, partName, contentType) {
    const ctDoc = parseXmlStrict(dec.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
    const root = rootOf(ctDoc);
    const normalized = partName.startsWith('/') ? partName : `/${partName}`;
    const overrides = directChildren(root, CT_NS, 'Override');
    const existing = overrides.find(o => o.getAttribute('PartName') === normalized);
    if (existing) {
        existing.setAttribute('ContentType', contentType);
    }
    else {
        const el = ctDoc.createElementNS(CT_NS, 'Override');
        el.setAttribute('PartName', normalized);
        el.setAttribute('ContentType', contentType);
        root.appendChild(el);
    }
    parts['[Content_Types].xml'] = enc.encode(serializeXml(ctDoc));
}
function removeContentTypeOverride(parts, partName) {
    const ctDoc = parseXmlStrict(dec.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
    const normalized = partName.startsWith('/') ? partName : `/${partName}`;
    for (const o of directChildren(rootOf(ctDoc), CT_NS, 'Override')) {
        if (o.getAttribute('PartName') === normalized)
            o.parentNode?.removeChild(o);
    }
    parts['[Content_Types].xml'] = enc.encode(serializeXml(ctDoc));
}
/** Return ordered slides from `ppt/presentation.xml` `<p:sldIdLst>`. */
export function listSlides(parts) {
    const presDoc = parseXmlStrict(dec.decode(parts['ppt/presentation.xml']), 'ppt/presentation.xml');
    const rels = parseRelsMap(parts, 'ppt/_rels/presentation.xml.rels');
    const sldIdLst = firstDirectChild(rootOf(presDoc), P_NS, 'sldIdLst');
    if (!sldIdLst)
        return [];
    const sldIds = directChildren(sldIdLst, P_NS, 'sldId');
    const out = [];
    for (const el of sldIds) {
        const slideId = el.getAttribute('id');
        const rId = attr(el, R_NS, 'id', 'r:id');
        const rel = rId ? rels.get(rId) : undefined;
        if (!slideId || !rel || rel.external)
            continue;
        const partPath = resolvePartTarget('ppt/presentation.xml', rel.target);
        out.push({ slideId, rId, partPath, index: out.length });
    }
    return out;
}
function collectDrawingSpans(aP) {
    const spans = [];
    let pos = 0;
    for (let child = aP.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.namespaceURI !== A_NS)
            continue;
        if (el.localName === 'r') {
            const tEl = firstDirectChild(el, A_NS, 't');
            const text = tEl?.textContent ?? '';
            spans.push({ kind: 'run', node: el, parent: aP, textEl: tEl, text, start: pos, end: pos + text.length });
            pos += text.length;
        }
        else if (el.localName === 'br') {
            spans.push({ kind: 'br', node: el, parent: aP, text: '\n', start: pos, end: pos + 1 });
            pos += 1;
        }
        else if (el.localName === 'fld') {
            const tEl = firstDirectChild(el, A_NS, 't');
            const text = tEl?.textContent ?? '';
            spans.push({ kind: 'fld', node: el, parent: aP, textEl: tEl, text, start: pos, end: pos + text.length });
            pos += text.length;
        }
    }
    return spans;
}
export function drawingParagraphFlatText(aP) {
    return collectDrawingSpans(aP).map(s => s.text).join('');
}
function cloneDrawingRun(xmlDoc, source, text) {
    const r = xmlDoc.createElementNS(A_NS, 'a:r');
    const srcRPr = source ? firstDirectChild(source, A_NS, 'rPr') : undefined;
    if (srcRPr) {
        r.appendChild(srcRPr.cloneNode(true));
    }
    else {
        const rPr = xmlDoc.createElementNS(A_NS, 'a:rPr');
        rPr.setAttribute('lang', 'zh-CN');
        const ea = xmlDoc.createElementNS(A_NS, 'a:ea');
        ea.setAttribute('typeface', 'Microsoft YaHei');
        rPr.appendChild(ea);
        r.appendChild(rPr);
    }
    const t = xmlDoc.createElementNS(A_NS, 'a:t');
    t.appendChild(xmlDoc.createTextNode(text));
    r.appendChild(t);
    return r;
}
function insertDrawingTextNodes(xmlDoc, aP, sourceRun, text, refNode) {
    const lines = text.split(/\r?\n/);
    const srcRPr = sourceRun ? firstDirectChild(sourceRun, A_NS, 'rPr') : undefined;
    lines.forEach((line, idx) => {
        if (idx > 0) {
            const br = xmlDoc.createElementNS(A_NS, 'a:br');
            if (srcRPr)
                br.appendChild(srcRPr.cloneNode(true));
            if (refNode)
                aP.insertBefore(br, refNode);
            else
                aP.appendChild(br);
        }
        if (line.length > 0 || lines.length === 1) {
            const run = cloneDrawingRun(xmlDoc, sourceRun, line);
            if (refNode)
                aP.insertBefore(run, refNode);
            else
                aP.appendChild(run);
        }
    });
}
/**
 * Surgical cross-run text splice inside a DrawingML `<a:p>` while preserving
 * surrounding run `<a:rPr>` formatting (font size, color, bold, italic, CJK font).
 */
export function spliceDrawingParagraphText(xmlDoc, aP, start, end, expectedQuote, replacement) {
    const spans = collectDrawingSpans(aP);
    const full = spans.map(s => s.text).join('');
    if (start < 0 || end < start || end > full.length) {
        throw new PptxError('stale', '选区位置越界，幻灯片可能已被修改。');
    }
    if (full.slice(start, end) !== expectedQuote) {
        throw new PptxError('stale', '原文已变化，请重新选中后再修改。');
    }
    if (spans.length === 0) {
        const endPara = firstDirectChild(aP, A_NS, 'endParaRPr');
        insertDrawingTextNodes(xmlDoc, aP, undefined, replacement, endPara ?? null);
        return;
    }
    const covered = spans.filter(s => s.end > start && s.start < end);
    if (covered.length === 0) {
        // Insertion at a boundary, including appending after the last run.
        const after = spans.find(span => span.start >= start);
        if (after) {
            insertDrawingTextNodes(xmlDoc, aP, after.node, replacement, after.node);
        }
        else {
            const last = spans[spans.length - 1];
            insertDrawingTextNodes(xmlDoc, aP, last.node, replacement, last.node.nextSibling);
        }
        return;
    }
    const first = covered[0];
    const last = covered[covered.length - 1];
    const prefixText = first.text.slice(0, Math.max(0, start - first.start));
    const suffixText = last.text.slice(Math.max(0, end - last.start));
    const refNode = last.node.nextSibling;
    if (prefixText.length > 0) {
        aP.insertBefore(cloneDrawingRun(xmlDoc, first.node, prefixText), first.node);
    }
    if (replacement.length > 0) {
        insertDrawingTextNodes(xmlDoc, aP, first.node, replacement, refNode);
    }
    if (suffixText.length > 0) {
        aP.insertBefore(cloneDrawingRun(xmlDoc, last.node, suffixText), refNode);
    }
    for (const s of covered) {
        aP.removeChild(s.node);
    }
}
export function replaceDrawingParagraphText(xmlDoc, aP, replacement) {
    const full = drawingParagraphFlatText(aP);
    spliceDrawingParagraphText(xmlDoc, aP, 0, full.length, full, replacement);
}
function getSpTree(slideDoc) {
    const cSld = firstDirectChild(rootOf(slideDoc), P_NS, 'cSld');
    if (!cSld)
        throw new PptxError('invalid', '幻灯片缺少 p:cSld。');
    const spTree = firstDirectChild(cSld, P_NS, 'spTree');
    if (!spTree)
        throw new PptxError('invalid', '幻灯片缺少 p:spTree。');
    return spTree;
}
export function shapeIdOf(el) {
    const nv = firstDirectChild(el, P_NS, 'nvSpPr')
        ?? firstDirectChild(el, P_NS, 'nvGraphicFramePr')
        ?? firstDirectChild(el, P_NS, 'nvPicPr')
        ?? firstDirectChild(el, P_NS, 'nvGrpSpPr');
    const cNvPr = nv ? firstDirectChild(nv, P_NS, 'cNvPr') : undefined;
    return cNvPr?.getAttribute('id') ?? '';
}
export function findShapeById(slideDoc, shapeId) {
    const spTree = getSpTree(slideDoc);
    for (let c = spTree.firstChild; c; c = c.nextSibling) {
        if (c.nodeType !== 1)
            continue;
        const el = c;
        if (shapeIdOf(el) === shapeId)
            return el;
    }
    return undefined;
}
export function findTableByShapeId(slideDoc, shapeId) {
    const frame = findShapeById(slideDoc, shapeId);
    if (!frame || frame.localName !== 'graphicFrame')
        return undefined;
    const tbls = frame.getElementsByTagNameNS(A_NS, 'tbl');
    return tbls.length > 0 ? tbls[0] : undefined;
}
export function findPicByShapeId(slideDoc, shapeId) {
    const el = findShapeById(slideDoc, shapeId);
    return el?.localName === 'pic' ? el : undefined;
}
export function getShapeParagraphs(sp) {
    const txBody = firstDirectChild(sp, P_NS, 'txBody');
    return txBody ? directChildren(txBody, A_NS, 'p') : [];
}
function cellGridSpan(tc) {
    const raw = tc.getAttribute('gridSpan');
    const n = raw ? Number.parseInt(raw, 10) : 1;
    return Number.isFinite(n) && n > 0 ? n : 1;
}
function hasMergeFlag(tc) {
    const rowSpan = tc.getAttribute('rowSpan') ?? '';
    return tc.getAttribute('hMerge') === '1'
        || tc.getAttribute('hMerge') === 'true'
        || tc.getAttribute('vMerge') === '1'
        || tc.getAttribute('vMerge') === 'true'
        || (rowSpan !== '' && Number.parseInt(rowSpan, 10) > 1);
}
function setCellSolidFill(xmlDoc, tc, hex) {
    let tcPr = firstDirectChild(tc, A_NS, 'tcPr');
    if (!tcPr) {
        tcPr = xmlDoc.createElementNS(A_NS, 'a:tcPr');
        tc.appendChild(tcPr);
    }
    for (const tag of ['noFill', 'solidFill', 'gradFill', 'blipFill', 'pattFill', 'grpFill']) {
        const old = firstDirectChild(tcPr, A_NS, tag);
        if (old)
            tcPr.removeChild(old);
    }
    const solid = xmlDoc.createElementNS(A_NS, 'a:solidFill');
    const clr = xmlDoc.createElementNS(A_NS, 'a:srgbClr');
    clr.setAttribute('val', hex.replace(/^#/, '').toUpperCase());
    solid.appendChild(clr);
    // CT_TableCellProperties sequence: lnL..lnBlToTr, cell3D, [fillProperties], headers, extLst
    insertBeforeFirst(tcPr, solid, ['headers', 'extLst']);
}
export function updatePptxTableCells(xmlDoc, tbl, scope, coords, values) {
    const trs = directChildren(tbl, A_NS, 'tr');
    const writeCell = (tc, text) => {
        const txBody = firstDirectChild(tc, A_NS, 'txBody');
        const p = txBody ? firstDirectChild(txBody, A_NS, 'p') : undefined;
        if (!p)
            throw new PptxError('invalid', '目标单元格缺少段落节点。');
        replaceDrawingParagraphText(xmlDoc, p, text);
    };
    if (scope === 'cell') {
        const tr = trs[coords.rowIndex ?? -1];
        if (!tr)
            throw new PptxError('missing', '目标表格行不存在。');
        const tc = directChildren(tr, A_NS, 'tc')[coords.colIndex ?? -1];
        if (!tc)
            throw new PptxError('missing', '目标单元格不存在。');
        writeCell(tc, values[0] ?? '');
        return;
    }
    if (scope === 'row') {
        const tr = trs[coords.rowIndex ?? -1];
        if (!tr)
            throw new PptxError('missing', '目标表格行不存在。');
        const tcs = directChildren(tr, A_NS, 'tc');
        if (tcs.length !== values.length) {
            throw new PptxError('invalid', `整行替换单元格数量不匹配：期望 ${tcs.length}，实际收到 ${values.length}。`);
        }
        tcs.forEach((tc, i) => writeCell(tc, values[i]));
        return;
    }
    const targetCol = coords.colIndex ?? -1;
    if (targetCol < 0)
        throw new PptxError('invalid', '缺少列索引。');
    if (trs.length !== values.length) {
        throw new PptxError('invalid', `整列替换单元格数量不匹配：表格共 ${trs.length} 行，实际收到 ${values.length} 项。`);
    }
    const targets = [];
    for (const tr of trs) {
        const tcs = directChildren(tr, A_NS, 'tc');
        let col = 0;
        let matched;
        for (const tc of tcs) {
            const span = cellGridSpan(tc);
            if (col === targetCol) {
                if (span > 1 || hasMergeFlag(tc)) {
                    throw new PptxError('invalid', '该列存在跨行或跨列合并单元格，请改为按单元格替换。');
                }
                matched = tc;
                break;
            }
            col += span;
        }
        if (!matched)
            throw new PptxError('invalid', '该列存在合并单元格错位，请改为按单元格替换。');
        targets.push(matched);
    }
    targets.forEach((tc, i) => writeCell(tc, values[i]));
}
function splitDrawingRunAt(xmlDoc, aP, run, offset) {
    const tEl = firstDirectChild(run, A_NS, 't');
    const text = tEl?.textContent ?? '';
    if (!tEl || offset <= 0 || offset >= text.length)
        return;
    tEl.textContent = text.slice(0, offset);
    aP.insertBefore(cloneDrawingRun(xmlDoc, run, text.slice(offset)), run.nextSibling);
}
function splitDrawingParagraphAt(xmlDoc, aP, offset) {
    const span = collectDrawingSpans(aP).find(s => s.kind === 'run' && s.start < offset && offset < s.end);
    if (span)
        splitDrawingRunAt(xmlDoc, aP, span.node, offset - span.start);
}
function applyRunStyle(xmlDoc, r, style) {
    let rPr = firstDirectChild(r, A_NS, 'rPr');
    if (!rPr) {
        rPr = xmlDoc.createElementNS(A_NS, 'a:rPr');
        r.insertBefore(rPr, r.firstChild);
    }
    if (style.bold !== undefined)
        rPr.setAttribute('b', style.bold ? '1' : '0');
    if (style.italic !== undefined)
        rPr.setAttribute('i', style.italic ? '1' : '0');
    if (style.underline !== undefined)
        rPr.setAttribute('u', style.underline ? 'sng' : 'none');
    if (style.fontSize !== undefined)
        rPr.setAttribute('sz', String(Math.round(style.fontSize * 100)));
    if (style.color !== undefined) {
        for (const tag of ['noFill', 'solidFill', 'gradFill']) {
            const old = firstDirectChild(rPr, A_NS, tag);
            if (old)
                rPr.removeChild(old);
        }
        const solid = xmlDoc.createElementNS(A_NS, 'a:solidFill');
        const clr = xmlDoc.createElementNS(A_NS, 'a:srgbClr');
        clr.setAttribute('val', style.color.replace(/^#/, '').toUpperCase());
        solid.appendChild(clr);
        insertBeforeFirst(rPr, solid, ['effectLst', 'highlight', 'uLnTx', 'uLn', 'uFillTx', 'uFill', 'latin', 'ea', 'cs', 'sym', 'hlinkClick', 'hlinkMouseOver', 'rtl', 'extLst']);
    }
    if (style.highlight !== undefined) {
        const old = firstDirectChild(rPr, A_NS, 'highlight');
        if (old)
            rPr.removeChild(old);
        const hl = xmlDoc.createElementNS(A_NS, 'a:highlight');
        const clr = xmlDoc.createElementNS(A_NS, 'a:srgbClr');
        clr.setAttribute('val', style.highlight.replace(/^#/, '').toUpperCase());
        hl.appendChild(clr);
        insertBeforeFirst(rPr, hl, ['uLnTx', 'uLn', 'uFillTx', 'uFill', 'latin', 'ea', 'cs', 'sym', 'hlinkClick', 'hlinkMouseOver', 'rtl', 'extLst']);
    }
}
export function applyStyleToPptxParagraph(xmlDoc, aP, style, range) {
    if (style.align !== undefined) {
        let pPr = firstDirectChild(aP, A_NS, 'pPr');
        if (!pPr) {
            pPr = xmlDoc.createElementNS(A_NS, 'a:pPr');
            aP.insertBefore(pPr, aP.firstChild);
        }
        const algnMap = { left: 'l', center: 'ctr', right: 'r', justify: 'just' };
        pPr.setAttribute('algn', algnMap[style.align]);
    }
    const hasRunStyle = style.bold !== undefined || style.italic !== undefined || style.underline !== undefined
        || style.color !== undefined || style.highlight !== undefined || style.fontSize !== undefined;
    if (!hasRunStyle)
        return;
    const full = drawingParagraphFlatText(aP);
    const partial = range !== undefined && !(range.start === 0 && range.end === full.length);
    if (partial) {
        if (range.start < 0 || range.end < range.start || range.end > full.length || full.slice(range.start, range.end) !== range.quote) {
            throw new PptxError('stale', '原文已变化，请重新选中后再修改。');
        }
        splitDrawingParagraphAt(xmlDoc, aP, range.end);
        splitDrawingParagraphAt(xmlDoc, aP, range.start);
    }
    for (const span of collectDrawingSpans(aP)) {
        if (span.kind !== 'run')
            continue;
        if (partial && (span.end <= range.start || span.start >= range.end))
            continue;
        applyRunStyle(xmlDoc, span.node, style);
    }
}
export function applyStyleToPptxShape(xmlDoc, sp, style) {
    if (style.background !== undefined) {
        let spPr = firstDirectChild(sp, P_NS, 'spPr');
        if (!spPr) {
            spPr = xmlDoc.createElementNS(P_NS, 'p:spPr');
            sp.appendChild(spPr);
        }
        for (const tag of ['noFill', 'solidFill', 'gradFill']) {
            const old = firstDirectChild(spPr, A_NS, tag);
            if (old)
                spPr.removeChild(old);
        }
        const solid = xmlDoc.createElementNS(A_NS, 'a:solidFill');
        const clr = xmlDoc.createElementNS(A_NS, 'a:srgbClr');
        clr.setAttribute('val', style.background.replace(/^#/, '').toUpperCase());
        solid.appendChild(clr);
        insertBeforeFirst(spPr, solid, ['ln', 'effectLst', 'effectDag', 'scene3d', 'sp3d', 'extLst']);
    }
    const { background: _bg, ...paraStyle } = style;
    for (const aP of getShapeParagraphs(sp)) {
        applyStyleToPptxParagraph(xmlDoc, aP, paraStyle);
    }
}
export function applyStyleToPptxTableCells(xmlDoc, tbl, scope, coords, style) {
    const trs = directChildren(tbl, A_NS, 'tr');
    const cells = [];
    if (scope === 'table') {
        for (const tr of trs)
            cells.push(...directChildren(tr, A_NS, 'tc'));
    }
    else if (scope === 'row') {
        const tr = trs[coords.rowIndex ?? -1];
        if (!tr)
            throw new PptxError('missing', '目标表格行不存在。');
        cells.push(...directChildren(tr, A_NS, 'tc'));
    }
    else if (scope === 'cell') {
        const tr = trs[coords.rowIndex ?? -1];
        const tc = tr ? directChildren(tr, A_NS, 'tc')[coords.colIndex ?? -1] : undefined;
        if (!tc)
            throw new PptxError('missing', '目标单元格不存在。');
        cells.push(tc);
    }
    else if (scope === 'col') {
        const targetCol = coords.colIndex ?? -1;
        if (targetCol < 0)
            throw new PptxError('invalid', '缺少列索引。');
        for (const tr of trs) {
            let col = 0;
            for (const tc of directChildren(tr, A_NS, 'tc')) {
                const span = cellGridSpan(tc);
                if (col === targetCol) {
                    cells.push(tc);
                    break;
                }
                col += span;
            }
        }
    }
    const fillHex = style.background ?? style.highlight;
    const { background: _bg, highlight: _hl, ...paraStyle } = style;
    for (const tc of cells) {
        if (fillHex)
            setCellSolidFill(xmlDoc, tc, fillHex);
        const txBody = firstDirectChild(tc, A_NS, 'txBody');
        if (!txBody)
            continue;
        for (const aP of directChildren(txBody, A_NS, 'p')) {
            applyStyleToPptxParagraph(xmlDoc, aP, paraStyle);
        }
    }
}
export function setSlideBackground(slideDoc, bgHex) {
    const cSld = firstDirectChild(rootOf(slideDoc), P_NS, 'cSld');
    if (!cSld)
        throw new PptxError('invalid', '幻灯片缺少 p:cSld。');
    const old = firstDirectChild(cSld, P_NS, 'bg');
    if (old)
        cSld.removeChild(old);
    const bg = slideDoc.createElementNS(P_NS, 'p:bg');
    const bgPr = slideDoc.createElementNS(P_NS, 'p:bgPr');
    const solid = slideDoc.createElementNS(A_NS, 'a:solidFill');
    const clr = slideDoc.createElementNS(A_NS, 'a:srgbClr');
    clr.setAttribute('val', bgHex.replace(/^#/, '').toUpperCase());
    solid.appendChild(clr);
    bgPr.appendChild(solid);
    bgPr.appendChild(slideDoc.createElementNS(A_NS, 'a:effectLst'));
    bg.appendChild(bgPr);
    const spTree = firstDirectChild(cSld, P_NS, 'spTree');
    if (spTree)
        cSld.insertBefore(bg, spTree);
    else
        cSld.appendChild(bg);
}
export function getSlideBackgroundHex(slideDoc) {
    const cSld = firstDirectChild(rootOf(slideDoc), P_NS, 'cSld');
    const bg = cSld ? firstDirectChild(cSld, P_NS, 'bg') : undefined;
    const bgPr = bg ? firstDirectChild(bg, P_NS, 'bgPr') : undefined;
    const solid = bgPr ? firstDirectChild(bgPr, A_NS, 'solidFill') : undefined;
    const clr = solid ? firstDirectChild(solid, A_NS, 'srgbClr') : undefined;
    const val = clr?.getAttribute('val') ?? '';
    return /^[0-9a-fA-F]{6}$/.test(val) ? val.toUpperCase() : undefined;
}
export function readSlideNotes(parts, slidePartPath) {
    const rels = parseRelsMap(parts, relsPathFor(slidePartPath));
    for (const rel of rels.values()) {
        if (rel.type === REL_NOTES && !rel.external) {
            const notesPath = resolvePartTarget(slidePartPath, rel.target);
            const raw = parts[notesPath];
            if (!raw)
                return undefined;
            const notesDoc = parseXmlStrict(dec.decode(raw), notesPath);
            const sps = notesDoc.getElementsByTagNameNS(P_NS, 'sp');
            const lines = [];
            for (let i = 0; i < sps.length; i++) {
                const sp = sps[i];
                const ph = sp.getElementsByTagNameNS(P_NS, 'ph')[0];
                const phType = ph?.getAttribute('type') ?? '';
                if (phType === 'sldNum' || phType === 'hdr' || phType === 'ftr' || phType === 'dt')
                    continue;
                for (const p of getShapeParagraphs(sp)) {
                    const text = drawingParagraphFlatText(p).trim();
                    if (text)
                        lines.push(text);
                }
            }
            const joined = lines.join('\n').trim();
            return joined.length > 0 ? joined : undefined;
        }
    }
    return undefined;
}
function nextNumberedPart(parts, prefix, suffix) {
    let max = 0;
    const re = new RegExp(`^${prefix.replaceAll('/', '\\/')}(\\d+)${suffix.replaceAll('.', '\\.')}$`);
    for (const name of Object.keys(parts)) {
        const m = re.exec(name);
        if (m)
            max = Math.max(max, Number.parseInt(m[1], 10));
    }
    return max + 1;
}
export function setSlideNotes(parts, slidePartPath, notesText) {
    const slideRelsFile = relsPathFor(slidePartPath);
    const slideRelsDoc = parts[slideRelsFile]
        ? parseXmlStrict(dec.decode(parts[slideRelsFile]), slideRelsFile)
        : parseXmlStrict(buildSlideRelsXml(2), slideRelsFile);
    const rels = directChildren(rootOf(slideRelsDoc), PKG_REL_NS, 'Relationship');
    const existingRel = rels.find(r => r.getAttribute('Type') === REL_NOTES);
    if (existingRel) {
        const notesPath = resolvePartTarget(slidePartPath, existingRel.getAttribute('Target') ?? '');
        parts[notesPath] = enc.encode(buildNotesSlideXml(notesText));
        upsertContentTypeOverride(parts, notesPath, 'application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml');
        return;
    }
    const idx = nextNumberedPart(parts, 'ppt/notesSlides/notesSlide', '.xml');
    const notesPath = `ppt/notesSlides/notesSlide${idx}.xml`;
    const slideFileName = slidePartPath.split('/').pop();
    parts[notesPath] = enc.encode(buildNotesSlideXml(notesText));
    parts[relsPathFor(notesPath)] = enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<Relationships xmlns="${PKG_REL_NS}">`
        + `<Relationship Id="rId1" Type="${REL_SLIDE}" Target="../slides/${slideFileName}"/>`
        + `</Relationships>`);
    upsertContentTypeOverride(parts, notesPath, 'application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml');
    const rId = nextRelId(slideRelsDoc);
    const relEl = slideRelsDoc.createElementNS(PKG_REL_NS, 'Relationship');
    relEl.setAttribute('Id', rId);
    relEl.setAttribute('Type', REL_NOTES);
    relEl.setAttribute('Target', `../notesSlides/notesSlide${idx}.xml`);
    rootOf(slideRelsDoc).appendChild(relEl);
    parts[slideRelsFile] = enc.encode(serializeXml(slideRelsDoc));
}
/** Add an image binary into `ppt/media/*` and register it on one slide's `.rels`. */
export function registerPptxImage(parts, slidePartPath, imageBytes, mime) {
    const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpeg' : 'webp';
    const hash = createHash('sha256').update(imageBytes).digest('hex').slice(0, 16);
    const fileName = `img-${hash}.${ext}`;
    const mediaPath = `ppt/media/${fileName}`;
    parts[mediaPath] = imageBytes;
    ensureContentTypeDefault(parts, ext, mime);
    const slideRelsFile = relsPathFor(slidePartPath);
    const relsDoc = parts[slideRelsFile]
        ? parseXmlStrict(dec.decode(parts[slideRelsFile]), slideRelsFile)
        : parseXmlStrict(buildSlideRelsXml(2), slideRelsFile);
    const target = `../media/${fileName}`;
    const existing = directChildren(rootOf(relsDoc), PKG_REL_NS, 'Relationship')
        .find(r => r.getAttribute('Type') === REL_IMAGE && r.getAttribute('Target') === target);
    if (existing)
        return { rId: existing.getAttribute('Id') ?? '', target };
    const rId = nextRelId(relsDoc);
    const el = relsDoc.createElementNS(PKG_REL_NS, 'Relationship');
    el.setAttribute('Id', rId);
    el.setAttribute('Type', REL_IMAGE);
    el.setAttribute('Target', target);
    rootOf(relsDoc).appendChild(el);
    parts[slideRelsFile] = enc.encode(serializeXml(relsDoc));
    return { rId, target };
}
/** Replace an embedded image in a `<p:pic>` while keeping its exact `<a:xfrm>` geometry. */
export function replacePptxImage(parts, slidePartPath, picEl, imageBytes, mime, alt) {
    const { rId } = registerPptxImage(parts, slidePartPath, imageBytes, mime);
    const blip = picEl.getElementsByTagNameNS(A_NS, 'blip')[0];
    if (!blip)
        throw new PptxError('invalid', '图片节点缺少 a:blip 引用。');
    blip.setAttributeNS(R_NS, 'r:embed', rId);
    if (alt !== undefined) {
        const cNvPr = picEl.getElementsByTagNameNS(P_NS, 'cNvPr')[0];
        if (cNvPr)
            cNvPr.setAttribute('descr', alt);
    }
}
function allocateSlideId(presDoc) {
    const sldIdLst = firstDirectChild(rootOf(presDoc), P_NS, 'sldIdLst');
    let max = 255;
    if (sldIdLst) {
        for (const el of directChildren(sldIdLst, P_NS, 'sldId')) {
            const n = Number.parseInt(el.getAttribute('id') ?? '', 10);
            if (Number.isFinite(n))
                max = Math.max(max, n);
        }
    }
    return String(max + 1);
}
function ensureSldIdLst(presDoc) {
    const root = rootOf(presDoc);
    let sldIdLst = firstDirectChild(root, P_NS, 'sldIdLst');
    if (!sldIdLst) {
        sldIdLst = presDoc.createElementNS(P_NS, 'p:sldIdLst');
        insertBeforeFirst(root, sldIdLst, ['sldSz', 'notesSz', 'custDataLst', 'modifyVerifier', 'extLst']);
    }
    return sldIdLst;
}
/** Batch-insert multiple slides in one pass, serializing presentation/rels/Content_Types once. */
export function addSlidesBatchToDeck(parts, position, targetSlideIndex, items) {
    if (items.length === 0)
        return [];
    const presDoc = parseXmlStrict(dec.decode(parts['ppt/presentation.xml']), 'ppt/presentation.xml');
    const presRelsDoc = parseXmlStrict(dec.decode(parts['ppt/_rels/presentation.xml.rels']), 'ppt/_rels/presentation.xml.rels');
    const ctDoc = parseXmlStrict(dec.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
    const ctRoot = rootOf(ctDoc);
    const existingOverrides = new Set(directChildren(ctRoot, CT_NS, 'Override').map(o => o.getAttribute('PartName') ?? ''));
    const sldIdLst = ensureSldIdLst(presDoc);
    const existingIds = directChildren(sldIdLst, P_NS, 'sldId');
    let insertRef = null;
    if (position === 'before' && targetSlideIndex !== undefined && targetSlideIndex >= 1 && targetSlideIndex <= existingIds.length) {
        insertRef = existingIds[targetSlideIndex - 1];
    }
    else if (position === 'after' && targetSlideIndex !== undefined && targetSlideIndex >= 1 && targetSlideIndex < existingIds.length) {
        insertRef = existingIds[targetSlideIndex];
    }
    let maxSlideId = 255;
    for (const el of existingIds) {
        const n = Number.parseInt(el.getAttribute('id') ?? '', 10);
        if (Number.isFinite(n))
            maxSlideId = Math.max(maxSlideId, n);
    }
    let maxRelNum = 0;
    for (const rel of directChildren(rootOf(presRelsDoc), PKG_REL_NS, 'Relationship')) {
        const m = /^rId(\d+)$/.exec(rel.getAttribute('Id') ?? '');
        if (m)
            maxRelNum = Math.max(maxRelNum, Number.parseInt(m[1], 10));
    }
    let nextSlideNum = nextNumberedPart(parts, 'ppt/slides/slide', '.xml');
    const added = [];
    for (const item of items) {
        const partPath = `ppt/slides/slide${nextSlideNum++}.xml`;
        const slideId = String(++maxSlideId);
        const rId = `rId${++maxRelNum}`;
        parts[partPath] = enc.encode(item.slideXml);
        parts[relsPathFor(partPath)] = enc.encode(buildSlideRelsXml(item.layoutIndex ?? 2, item.extraRels ?? []));
        const overrideName = `/${partPath}`;
        if (!existingOverrides.has(overrideName)) {
            const ov = ctDoc.createElementNS(CT_NS, 'Override');
            ov.setAttribute('PartName', overrideName);
            ov.setAttribute('ContentType', 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml');
            ctRoot.appendChild(ov);
            existingOverrides.add(overrideName);
        }
        const relEl = presRelsDoc.createElementNS(PKG_REL_NS, 'Relationship');
        relEl.setAttribute('Id', rId);
        relEl.setAttribute('Type', REL_SLIDE);
        relEl.setAttribute('Target', `slides/${partPath.slice('ppt/slides/'.length)}`);
        rootOf(presRelsDoc).appendChild(relEl);
        const sldIdEl = presDoc.createElementNS(P_NS, 'p:sldId');
        sldIdEl.setAttribute('id', slideId);
        sldIdEl.setAttributeNS(R_NS, 'r:id', rId);
        if (insertRef)
            sldIdLst.insertBefore(sldIdEl, insertRef);
        else
            sldIdLst.appendChild(sldIdEl);
        if (item.notes && item.notes.trim()) {
            setSlideNotes(parts, partPath, item.notes.trim());
        }
        added.push({ slideId, partPath });
    }
    parts['ppt/presentation.xml'] = enc.encode(serializeXml(presDoc));
    parts['ppt/_rels/presentation.xml.rels'] = enc.encode(serializeXml(presRelsDoc));
    // Re-merge any notes overrides added by setSlideNotes into ctDoc only if no notes were added; otherwise ctDoc already updated
    const currentCt = parseXmlStrict(dec.decode(parts['[Content_Types].xml']), '[Content_Types].xml');
    const curOverrides = new Set(directChildren(rootOf(currentCt), CT_NS, 'Override').map(o => o.getAttribute('PartName') ?? ''));
    let ctChanged = false;
    for (const { partPath } of added) {
        const name = `/${partPath}`;
        if (!curOverrides.has(name)) {
            const ov = currentCt.createElementNS(CT_NS, 'Override');
            ov.setAttribute('PartName', name);
            ov.setAttribute('ContentType', 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml');
            rootOf(currentCt).appendChild(ov);
            ctChanged = true;
        }
    }
    if (ctChanged)
        parts['[Content_Types].xml'] = enc.encode(serializeXml(currentCt));
    return added;
}
/** Insert a new slide XML part into the deck and update presentation/rels/Content_Types. */
export function addSlideToDeck(parts, position, targetSlideIndex, slideXml, opts = {}) {
    const presDoc = parseXmlStrict(dec.decode(parts['ppt/presentation.xml']), 'ppt/presentation.xml');
    const presRelsDoc = parseXmlStrict(dec.decode(parts['ppt/_rels/presentation.xml.rels']), 'ppt/_rels/presentation.xml.rels');
    const sldIdLst = ensureSldIdLst(presDoc);
    const existingIds = directChildren(sldIdLst, P_NS, 'sldId');
    const slideNum = nextNumberedPart(parts, 'ppt/slides/slide', '.xml');
    const partPath = `ppt/slides/slide${slideNum}.xml`;
    const slideId = allocateSlideId(presDoc);
    const rId = nextRelId(presRelsDoc);
    parts[partPath] = enc.encode(slideXml);
    parts[relsPathFor(partPath)] = enc.encode(buildSlideRelsXml(opts.layoutIndex ?? 2, opts.extraRels ?? []));
    upsertContentTypeOverride(parts, partPath, 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml');
    if (opts.notes && opts.notes.trim()) {
        setSlideNotes(parts, partPath, opts.notes.trim());
    }
    const relEl = presRelsDoc.createElementNS(PKG_REL_NS, 'Relationship');
    relEl.setAttribute('Id', rId);
    relEl.setAttribute('Type', REL_SLIDE);
    relEl.setAttribute('Target', `slides/slide${slideNum}.xml`);
    rootOf(presRelsDoc).appendChild(relEl);
    parts['ppt/_rels/presentation.xml.rels'] = enc.encode(serializeXml(presRelsDoc));
    const sldIdEl = presDoc.createElementNS(P_NS, 'p:sldId');
    sldIdEl.setAttribute('id', slideId);
    sldIdEl.setAttributeNS(R_NS, 'r:id', rId);
    if (position === 'end' || targetSlideIndex === undefined || existingIds.length === 0) {
        sldIdLst.appendChild(sldIdEl);
    }
    else {
        const refEl = existingIds[Math.max(0, Math.min(existingIds.length - 1, targetSlideIndex))];
        if (position === 'before')
            sldIdLst.insertBefore(sldIdEl, refEl);
        else
            sldIdLst.insertBefore(sldIdEl, refEl.nextSibling);
    }
    parts['ppt/presentation.xml'] = enc.encode(serializeXml(presDoc));
    return { slideId, partPath };
}
/** Duplicate an existing slide (preserving its exact layout/master/media/chart rels, excluding notes). */
export function duplicateSlideInDeck(parts, sourceSlideIndex, position = 'after') {
    const slides = listSlides(parts);
    const src = slides[sourceSlideIndex];
    if (!src)
        throw new PptxError('missing', `未找到第 ${sourceSlideIndex + 1} 张幻灯片。`);
    const srcXml = parts[src.partPath];
    if (!srcXml)
        throw new PptxError('missing', `幻灯片部件缺失：${src.partPath}`);
    const presDoc = parseXmlStrict(dec.decode(parts['ppt/presentation.xml']), 'ppt/presentation.xml');
    const presRelsDoc = parseXmlStrict(dec.decode(parts['ppt/_rels/presentation.xml.rels']), 'ppt/_rels/presentation.xml.rels');
    const sldIdLst = ensureSldIdLst(presDoc);
    const existingIds = directChildren(sldIdLst, P_NS, 'sldId');
    const slideNum = nextNumberedPart(parts, 'ppt/slides/slide', '.xml');
    const partPath = `ppt/slides/slide${slideNum}.xml`;
    const slideId = allocateSlideId(presDoc);
    const rId = nextRelId(presRelsDoc);
    parts[partPath] = new Uint8Array(srcXml);
    const srcRelsRaw = parts[relsPathFor(src.partPath)];
    if (srcRelsRaw) {
        const relsDoc = parseXmlStrict(dec.decode(srcRelsRaw), relsPathFor(src.partPath));
        // Drop notesSlide rel so the clone doesn't share ownership of the source's notes part
        for (const rel of directChildren(rootOf(relsDoc), PKG_REL_NS, 'Relationship')) {
            if (rel.getAttribute('Type') === REL_NOTES)
                rel.parentNode?.removeChild(rel);
        }
        parts[relsPathFor(partPath)] = enc.encode(serializeXml(relsDoc));
    }
    else {
        parts[relsPathFor(partPath)] = enc.encode(buildSlideRelsXml(2));
    }
    upsertContentTypeOverride(parts, partPath, 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml');
    const relEl = presRelsDoc.createElementNS(PKG_REL_NS, 'Relationship');
    relEl.setAttribute('Id', rId);
    relEl.setAttribute('Type', REL_SLIDE);
    relEl.setAttribute('Target', `slides/slide${slideNum}.xml`);
    rootOf(presRelsDoc).appendChild(relEl);
    parts['ppt/_rels/presentation.xml.rels'] = enc.encode(serializeXml(presRelsDoc));
    const sldIdEl = presDoc.createElementNS(P_NS, 'p:sldId');
    sldIdEl.setAttribute('id', slideId);
    sldIdEl.setAttributeNS(R_NS, 'r:id', rId);
    if (position === 'end') {
        sldIdLst.appendChild(sldIdEl);
    }
    else {
        const refEl = existingIds[sourceSlideIndex];
        if (refEl)
            sldIdLst.insertBefore(sldIdEl, refEl.nextSibling);
        else
            sldIdLst.appendChild(sldIdEl);
    }
    parts['ppt/presentation.xml'] = enc.encode(serializeXml(presDoc));
    return { slideId, partPath };
}
/** Delete slides by 0-based indices, cleaning up rels, Content_Types, and unshared notesSlide parts. */
export function deleteSlideFromDeck(parts, slideIndices) {
    const slides = listSlides(parts);
    const removeSet = new Set(slideIndices);
    for (const idx of removeSet) {
        if (idx < 0 || idx >= slides.length)
            throw new PptxError('missing', `未找到第 ${idx + 1} 张幻灯片。`);
    }
    if (slides.length - removeSet.size < 1) {
        throw new PptxError('invalid', '不能删除最后一张幻灯片，演示文稿至少需保留 1 页。');
    }
    const presDoc = parseXmlStrict(dec.decode(parts['ppt/presentation.xml']), 'ppt/presentation.xml');
    const presRelsDoc = parseXmlStrict(dec.decode(parts['ppt/_rels/presentation.xml.rels']), 'ppt/_rels/presentation.xml.rels');
    const sldIdLst = ensureSldIdLst(presDoc);
    const removedRIds = new Set();
    const notesToCheck = new Set();
    for (const idx of removeSet) {
        const s = slides[idx];
        removedRIds.add(s.rId);
        const sRels = parseRelsMap(parts, relsPathFor(s.partPath));
        for (const rel of sRels.values()) {
            if (rel.type === REL_NOTES && !rel.external) {
                notesToCheck.add(resolvePartTarget(s.partPath, rel.target));
            }
        }
        delete parts[s.partPath];
        delete parts[relsPathFor(s.partPath)];
        removeContentTypeOverride(parts, s.partPath);
    }
    for (const el of directChildren(sldIdLst, P_NS, 'sldId')) {
        if (removedRIds.has(attr(el, R_NS, 'id', 'r:id')))
            el.parentNode?.removeChild(el);
    }
    for (const rel of directChildren(rootOf(presRelsDoc), PKG_REL_NS, 'Relationship')) {
        if (removedRIds.has(rel.getAttribute('Id') ?? ''))
            rel.parentNode?.removeChild(rel);
    }
    parts['ppt/presentation.xml'] = enc.encode(serializeXml(presDoc));
    parts['ppt/_rels/presentation.xml.rels'] = enc.encode(serializeXml(presRelsDoc));
    // Remove notesSlide parts only if no remaining slide references them
    const surviving = listSlides(parts);
    const usedNotes = new Set();
    for (const s of surviving) {
        for (const rel of parseRelsMap(parts, relsPathFor(s.partPath)).values()) {
            if (rel.type === REL_NOTES && !rel.external)
                usedNotes.add(resolvePartTarget(s.partPath, rel.target));
        }
    }
    for (const np of notesToCheck) {
        if (usedNotes.has(np))
            continue;
        delete parts[np];
        delete parts[relsPathFor(np)];
        removeContentTypeOverride(parts, np);
    }
}
/** Reorder `<p:sldId>` entries in `ppt/presentation.xml` using 1-based page numbers. */
export function reorderSlidesInDeck(parts, opts) {
    const presDoc = parseXmlStrict(dec.decode(parts['ppt/presentation.xml']), 'ppt/presentation.xml');
    const sldIdLst = ensureSldIdLst(presDoc);
    const sldIds = directChildren(sldIdLst, P_NS, 'sldId');
    const count = sldIds.length;
    let nextElements;
    if (opts.order) {
        if (opts.order.length !== count) {
            throw new PptxError('invalid', `order 长度必须等于当前页数（${count}）。`);
        }
        const seen = new Set();
        nextElements = opts.order.map(num => {
            if (!Number.isInteger(num) || num < 1 || num > count || seen.has(num)) {
                throw new PptxError('invalid', `order 必须是 1~${count} 的不重复全排列。`);
            }
            seen.add(num);
            return sldIds[num - 1];
        });
    }
    else {
        const from = (opts.from ?? 0) - 1;
        const to = (opts.to ?? 0) - 1;
        if (from < 0 || from >= count || to < 0 || to >= count) {
            throw new PptxError('invalid', `from/to 必须在 1~${count} 之间。`);
        }
        nextElements = [...sldIds];
        const [moved] = nextElements.splice(from, 1);
        nextElements.splice(to, 0, moved);
    }
    for (const el of sldIds)
        sldIdLst.removeChild(el);
    for (const el of nextElements)
        sldIdLst.appendChild(el);
    parts['ppt/presentation.xml'] = enc.encode(serializeXml(presDoc));
}
function validatePptxParts(parts, options) {
    const domCache = options?.domCache ?? new Map();
    const dirtyParts = options?.dirtyParts;
    const getXml = (name) => {
        const cached = domCache.get(name);
        if (cached)
            return cached;
        const parsed = parseXmlStrict(dec.decode(parts[name]), name);
        domCache.set(name, parsed);
        return parsed;
    };
    // Gate 1: Mandatory OPC parts
    for (const req of MANDATORY_PARTS) {
        if (!parts[req])
            throw new PptxError('invalid', `门禁校验失败：缺少必备部件 ${req}`);
    }
    // Gate 2: XML & .rels well-formedness (incremental on dirtyParts when provided, full otherwise)
    const entryNames = Object.keys(parts);
    if (entryNames.length > MAX_ENTRIES) {
        throw new PptxError('too-large', `门禁校验失败：归档条目数超出上限（${MAX_ENTRIES}）。`);
    }
    const xmlTargets = dirtyParts ? Array.from(dirtyParts).filter(n => parts[n] !== undefined) : entryNames;
    for (const name of xmlTargets) {
        if (name.endsWith('.xml') || name.endsWith('.rels')) {
            getXml(name);
        }
    }
    // Gate 3: Unique p:sldId and resolvable presentation.xml.rels slide targets
    const presDoc = getXml('ppt/presentation.xml');
    const presRelsDoc = getXml('ppt/_rels/presentation.xml.rels');
    const presRels = new Map();
    for (const el of directChildren(rootOf(presRelsDoc), PKG_REL_NS, 'Relationship')) {
        const id = el.getAttribute('Id');
        const target = el.getAttribute('Target');
        const type = el.getAttribute('Type') ?? '';
        if (id && target)
            presRels.set(id, { target, type, external: el.getAttribute('TargetMode') === 'External' });
    }
    const sldIdLst = firstDirectChild(rootOf(presDoc), P_NS, 'sldIdLst');
    const sldIds = sldIdLst ? directChildren(sldIdLst, P_NS, 'sldId') : [];
    if (sldIds.length === 0) {
        throw new PptxError('invalid', '门禁校验失败：演示文稿至少需包含 1 张幻灯片。');
    }
    const seenSlideIds = new Set();
    const slidePaths = [];
    for (const el of sldIds) {
        const id = el.getAttribute('id');
        const rId = attr(el, R_NS, 'id', 'r:id');
        if (!id || seenSlideIds.has(id)) {
            throw new PptxError('invalid', `门禁校验失败：存在缺失或重复的 p:sldId（${id}）。`);
        }
        seenSlideIds.add(id);
        const rel = rId ? presRels.get(rId) : undefined;
        if (!rel || rel.external) {
            throw new PptxError('invalid', `门禁校验失败：presentation.xml.rels 缺少关系 ${rId}。`);
        }
        const target = resolvePartTarget('ppt/presentation.xml', rel.target);
        if (!parts[target]) {
            throw new PptxError('invalid', `门禁校验失败：幻灯片部件不存在（${target}）。`);
        }
        slidePaths.push(target);
    }
    // Gate 4: Slide r:embed / layout relationship resolution (only dirty slides when dirtyParts provided)
    for (const sp of slidePaths) {
        const spRelsPath = relsPathFor(sp);
        if (dirtyParts && !dirtyParts.has(sp) && !dirtyParts.has(spRelsPath))
            continue;
        const sDoc = getXml(sp);
        const sRels = new Map();
        if (parts[spRelsPath]) {
            const sRelsDoc = getXml(spRelsPath);
            for (const el of directChildren(rootOf(sRelsDoc), PKG_REL_NS, 'Relationship')) {
                const id = el.getAttribute('Id');
                const target = el.getAttribute('Target');
                const type = el.getAttribute('Type') ?? '';
                if (id && target)
                    sRels.set(id, { target, type, external: el.getAttribute('TargetMode') === 'External' });
            }
        }
        for (const rel of sRels.values()) {
            if (rel.external)
                continue;
            const target = resolvePartTarget(sp, rel.target);
            if (rel.type === REL_LAYOUT || rel.type === REL_NOTES || rel.type === REL_IMAGE) {
                if (!parts[target]) {
                    throw new PptxError('invalid', `门禁校验失败：${sp} 关联部件缺失（${target}）。`);
                }
            }
        }
        const blips = sDoc.getElementsByTagNameNS(A_NS, 'blip');
        for (let i = 0; i < blips.length; i++) {
            const embed = attr(blips[i], R_NS, 'embed', 'r:embed');
            if (embed) {
                const rel = sRels.get(embed);
                if (!rel || (!rel.external && !parts[resolvePartTarget(sp, rel.target)])) {
                    throw new PptxError('invalid', `门禁校验失败：${sp} 存在悬空图片引用 ${embed}。`);
                }
            }
            const link = attr(blips[i], R_NS, 'link', 'r:link');
            if (link) {
                const rel = sRels.get(link);
                if (!rel || (!rel.external && !parts[resolvePartTarget(sp, rel.target)])) {
                    throw new PptxError('invalid', `门禁校验失败：${sp} 存在悬空链接图片引用 ${link}。`);
                }
            }
        }
    }
    // Gate 5: [Content_Types].xml Overrides for slides/notes and Defaults for media extensions
    const ctDoc = getXml('[Content_Types].xml');
    const overrides = new Set(directChildren(rootOf(ctDoc), CT_NS, 'Override').map(o => o.getAttribute('PartName') ?? ''));
    const defaults = new Set(directChildren(rootOf(ctDoc), CT_NS, 'Default').map(d => (d.getAttribute('Extension') ?? '').toLowerCase()));
    for (const sp of slidePaths) {
        if (!overrides.has(`/${sp}`)) {
            throw new PptxError('invalid', `门禁校验失败：[Content_Types].xml 缺少 /${sp} 的 Override 声明。`);
        }
    }
    for (const name of entryNames) {
        if (name.startsWith('ppt/notesSlides/') && name.endsWith('.xml') && !overrides.has(`/${name}`)) {
            throw new PptxError('invalid', `门禁校验失败：[Content_Types].xml 缺少 /${name} 的 Override 声明。`);
        }
        if (name.startsWith('ppt/media/')) {
            const dot = name.lastIndexOf('.');
            const ext = dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
            if (ext && !defaults.has(ext)) {
                throw new PptxError('invalid', `门禁校验失败：[Content_Types].xml 缺少媒体后缀 .${ext} 的 Default 声明。`);
            }
        }
    }
}
/**
 * 6-gate pre-commit OPC/XML integrity check before packing `.pptx`.
 * Throws `PptxError` on any violation so `HEAD.json` is never polluted.
 */
export function validateAndPackPptx(parts, options) {
    validatePptxParts(parts, options);
    // Gate 6: Archive size limit
    const packed = packPartsSync(parts);
    if (packed.byteLength > MAX_PACK_BYTES) {
        throw new PptxError('too-large', '门禁校验失败：生成的 PPTX 超过 25 MB 限制。');
    }
    return packed;
}
/** Async variant of `validateAndPackPptx` using non-blocking `fflate.zip` for large archives. */
export async function validateAndPackPptxAsync(parts, options) {
    validatePptxParts(parts, options);
    const packed = await packPartsAsync(parts);
    if (packed.byteLength > MAX_PACK_BYTES) {
        throw new PptxError('too-large', '门禁校验失败：生成的 PPTX 超过 25 MB 限制。');
    }
    return packed;
}
//# sourceMappingURL=pptx-ooxml.js.map