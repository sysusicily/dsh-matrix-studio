/**
 * Project a `.pptx` binary package into a flat `DocBlock[]` array for
 * `DocReader` collaborative editing and AI context outlines.
 *
 * Every slide opens with a lightweight read-only `kind: 'slide'` header block
 * so every `[data-block]` stays a direct child of `.doc-content`.
 */
import { createHash } from 'node:crypto';
import { validateBody } from '../../shared/doc-sanitize.js';
import { A_NS, C_NS, DGM_NS, P_NS, PKG_REL_NS, R_NS, REL_IMAGE, REL_LAYOUT, attr, directChildren, firstDirectChild, getShapeParagraphs, getSlideBackgroundHex, listSlides, parseXmlStrict, readSlideNotes, relsPathFor, resolvePartTarget, rootOf, shapeIdOf, unpackPptx, } from './pptx-ooxml.js';
const dec = new TextDecoder();
const HEX_RE = /^[0-9a-fA-F]{6}$/;
function parseThemeColors(parts) {
    const map = new Map();
    const themeKey = Object.keys(parts).find(k => /^ppt\/theme\/theme\d+\.xml$/i.test(k)) ?? 'ppt/theme/theme1.xml';
    const raw = parts[themeKey];
    if (!raw)
        return map;
    try {
        const doc = parseXmlStrict(dec.decode(raw), themeKey);
        const scheme = doc.getElementsByTagNameNS(A_NS, 'clrScheme')[0];
        if (!scheme)
            return map;
        for (let c = scheme.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 1)
                continue;
            const el = c;
            const name = el.localName;
            if (!name)
                continue;
            const srgb = firstDirectChild(el, A_NS, 'srgbClr');
            const sys = firstDirectChild(el, A_NS, 'sysClr');
            const val = srgb?.getAttribute('val') || sys?.getAttribute('lastClr') || '';
            if (HEX_RE.test(val))
                map.set(name, val.toUpperCase());
        }
        const aliases = [['bg1', 'lt1'], ['tx1', 'dk1'], ['bg2', 'lt2'], ['tx2', 'dk2']];
        for (const [alias, target] of aliases) {
            const hit = map.get(target);
            if (hit && !map.has(alias))
                map.set(alias, hit);
        }
    }
    catch { /* Non-fatal: fall back to explicit srgbClr only. */ }
    return map;
}
function resolveColorHex(container, themeColors) {
    if (!container)
        return undefined;
    const srgb = firstDirectChild(container, A_NS, 'srgbClr');
    const srgbVal = srgb?.getAttribute('val') ?? '';
    if (HEX_RE.test(srgbVal))
        return srgbVal.toUpperCase();
    const scheme = firstDirectChild(container, A_NS, 'schemeClr');
    const schemeVal = scheme?.getAttribute('val') ?? '';
    if (schemeVal)
        return themeColors.get(schemeVal);
    return undefined;
}
function parseSlideSize(parts) {
    let w = 12192000;
    let h = 6858000;
    const raw = parts['ppt/presentation.xml'];
    if (raw) {
        try {
            const presDoc = parseXmlStrict(dec.decode(raw), 'ppt/presentation.xml');
            const sldSz = firstDirectChild(rootOf(presDoc), P_NS, 'sldSz');
            const cx = Number.parseInt(sldSz?.getAttribute('cx') ?? '', 10);
            const cy = Number.parseInt(sldSz?.getAttribute('cy') ?? '', 10);
            if (Number.isFinite(cx) && cx > 0 && Number.isFinite(cy) && cy > 0) {
                w = cx;
                h = cy;
            }
        }
        catch { /* Fall back to 16:9 standard EMU. */ }
    }
    const ratio = Math.min(4, Math.max(0.5, Math.round((w / h) * 10000) / 10000));
    return { w, h, ratio };
}
function roundPct(val, total) {
    return Math.round((val / total) * 10000) / 100;
}
function clampPct(val, min, max) {
    return Math.min(max, Math.max(min, val));
}
function resolveSlideBgHex(slideDoc, themeColors) {
    const cSld = firstDirectChild(rootOf(slideDoc), P_NS, 'cSld');
    const bg = cSld ? firstDirectChild(cSld, P_NS, 'bg') : undefined;
    const bgPr = bg ? firstDirectChild(bg, P_NS, 'bgPr') : undefined;
    const solid = bgPr ? firstDirectChild(bgPr, A_NS, 'solidFill') : undefined;
    return resolveColorHex(solid, themeColors) ?? getSlideBackgroundHex(slideDoc);
}
function extractShapeBoxStyle(el, slideW, slideH, themeColors) {
    const spPr = firstDirectChild(el, P_NS, 'spPr');
    const xfrm = (spPr ? firstDirectChild(spPr, A_NS, 'xfrm') : undefined) ?? firstDirectChild(el, P_NS, 'xfrm');
    if (!xfrm)
        return undefined;
    const off = firstDirectChild(xfrm, A_NS, 'off');
    const ext = firstDirectChild(xfrm, A_NS, 'ext');
    const xEmu = Number.parseInt(off?.getAttribute('x') ?? '', 10);
    const yEmu = Number.parseInt(off?.getAttribute('y') ?? '', 10);
    const cxEmu = Number.parseInt(ext?.getAttribute('cx') ?? '', 10);
    const cyEmu = Number.parseInt(ext?.getAttribute('cy') ?? '', 10);
    if (!Number.isFinite(cxEmu) || cxEmu <= 0 || !Number.isFinite(cyEmu) || cyEmu <= 0)
        return undefined;
    const box = {
        x: clampPct(roundPct(Number.isFinite(xEmu) ? xEmu : 0, slideW), -50, 150),
        y: clampPct(roundPct(Number.isFinite(yEmu) ? yEmu : 0, slideH), -50, 150),
        w: clampPct(roundPct(cxEmu, slideW), 0, 150),
        h: clampPct(roundPct(cyEmu, slideH), 0, 150),
    };
    if (spPr) {
        const geom = firstDirectChild(spPr, A_NS, 'prstGeom');
        const prst = geom?.getAttribute('prst');
        if (prst === 'roundRect' || prst === 'snipRoundRect')
            box.rounded = true;
        const fill = resolveColorHex(firstDirectChild(spPr, A_NS, 'solidFill'), themeColors);
        if (fill)
            box.fill = fill;
        const ln = firstDirectChild(spPr, A_NS, 'ln');
        if (ln && !firstDirectChild(ln, A_NS, 'noFill')) {
            const border = resolveColorHex(firstDirectChild(ln, A_NS, 'solidFill'), themeColors);
            if (border)
                box.border = border;
        }
    }
    const txBody = firstDirectChild(el, P_NS, 'txBody');
    const bodyPr = txBody ? firstDirectChild(txBody, A_NS, 'bodyPr') : undefined;
    const anchor = bodyPr?.getAttribute('anchor');
    if (anchor === 't' || anchor === 'ctr' || anchor === 'b')
        box.valign = anchor;
    return box;
}
function extractParaMeta(aP, maxFontPt) {
    const meta = { fontPt: Math.min(240, Math.max(4, Math.round(maxFontPt * 10) / 10)) };
    const pPr = firstDirectChild(aP, A_NS, 'pPr');
    if (pPr) {
        const algn = pPr.getAttribute('algn');
        if (algn === 'l' || algn === 'ctr' || algn === 'r' || algn === 'just')
            meta.align = algn;
        const hasBuNone = Boolean(firstDirectChild(pPr, A_NS, 'buNone'));
        const hasBullet = Boolean(firstDirectChild(pPr, A_NS, 'buChar') || firstDirectChild(pPr, A_NS, 'buAutoNum'));
        if (hasBullet && !hasBuNone)
            meta.bullet = true;
    }
    return meta;
}
function parseMarks(rPr, themeColors) {
    const marks = [];
    let fontSizePt = 16;
    if (!rPr)
        return { marks, fontSizePt };
    const b = rPr.getAttribute('b');
    if (b === '1' || b === 'true')
        marks.push({ type: 'strong' });
    const i = rPr.getAttribute('i');
    if (i === '1' || i === 'true')
        marks.push({ type: 'em' });
    const u = rPr.getAttribute('u');
    if (u && u !== 'none')
        marks.push({ type: 'underline' });
    const strike = rPr.getAttribute('strike');
    if (strike && strike !== 'noStrike' && strike !== 'none')
        marks.push({ type: 'strike' });
    const sz = rPr.getAttribute('sz');
    if (sz) {
        const num = Number.parseInt(sz, 10);
        if (Number.isFinite(num) && num > 0)
            fontSizePt = num / 100;
    }
    const solid = firstDirectChild(rPr, A_NS, 'solidFill');
    const hex = resolveColorHex(solid, themeColors);
    if (hex) {
        if (hex !== '000000' && hex !== '1F2933')
            marks.push({ type: 'color', hex });
    }
    const hl = firstDirectChild(rPr, A_NS, 'highlight');
    const hlHex = resolveColorHex(hl, themeColors);
    if (hlHex)
        marks.push({ type: 'highlight', color: hlHex });
    return { marks, fontSizePt };
}
function extractDrawingLeaf(aP, leafId, themeColors, cellBg) {
    const runs = [];
    let maxFontPt = 16;
    for (let child = aP.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1)
            continue;
        const el = child;
        if (el.namespaceURI !== A_NS)
            continue;
        if (el.localName === 'r' || el.localName === 'fld') {
            const rPr = firstDirectChild(el, A_NS, 'rPr');
            const { marks, fontSizePt } = parseMarks(rPr, themeColors);
            maxFontPt = Math.max(maxFontPt, fontSizePt);
            const tEl = firstDirectChild(el, A_NS, 't');
            const text = tEl?.textContent ?? '';
            if (text.length > 0)
                runs.push({ text, marks });
        }
        else if (el.localName === 'br') {
            runs.push({ break: true });
        }
    }
    return {
        leaf: cellBg ? { id: leafId, runs, bg: cellBg } : { id: leafId, runs },
        maxFontPt,
    };
}
function cellFillHex(tc) {
    const tcPr = firstDirectChild(tc, A_NS, 'tcPr');
    if (!tcPr)
        return undefined;
    const solid = firstDirectChild(tcPr, A_NS, 'solidFill');
    const clr = solid ? firstDirectChild(solid, A_NS, 'srgbClr') : undefined;
    const val = clr?.getAttribute('val') ?? '';
    if (!HEX_RE.test(val))
        return undefined;
    const upper = val.toUpperCase();
    if (upper === 'FFFFFF' || upper === '000000')
        return undefined;
    return upper;
}
function mimeFromPath(target) {
    const lower = target.toLowerCase();
    if (lower.endsWith('.png'))
        return 'image/png';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg'))
        return 'image/jpeg';
    if (lower.endsWith('.webp'))
        return 'image/webp';
    return undefined;
}
function shapePosition(el) {
    const spPr = firstDirectChild(el, P_NS, 'spPr');
    const xfrm = (spPr ? firstDirectChild(spPr, A_NS, 'xfrm') : undefined) ?? firstDirectChild(el, P_NS, 'xfrm');
    const off = xfrm ? firstDirectChild(xfrm, A_NS, 'off') : undefined;
    const x = Number.parseInt(off?.getAttribute('x') ?? '0', 10) || 0;
    const y = Number.parseInt(off?.getAttribute('y') ?? '0', 10) || 0;
    return { y, x };
}
function placeholderType(sp) {
    const nv = firstDirectChild(sp, P_NS, 'nvSpPr');
    const nvPr = nv ? firstDirectChild(nv, P_NS, 'nvPr') : undefined;
    const ph = nvPr ? firstDirectChild(nvPr, P_NS, 'ph') : undefined;
    return ph?.getAttribute('type') ?? '';
}
function slideRelsEntries(parts, slidePartPath) {
    const map = new Map();
    const relsFile = relsPathFor(slidePartPath);
    const raw = parts[relsFile];
    if (!raw)
        return map;
    const doc = parseXmlStrict(dec.decode(raw), relsFile);
    for (const el of directChildren(rootOf(doc), PKG_REL_NS, 'Relationship')) {
        const id = el.getAttribute('Id') ?? '';
        const type = el.getAttribute('Type') ?? '';
        const target = el.getAttribute('Target') ?? '';
        if (id && target) {
            map.set(id, { type, target, external: el.getAttribute('TargetMode') === 'External' });
        }
    }
    return map;
}
function layoutDisplayName(parts, slidePartPath, rels) {
    for (const rel of rels.values()) {
        if (rel.type === REL_LAYOUT && !rel.external) {
            const lp = resolvePartTarget(slidePartPath, rel.target);
            const raw = parts[lp];
            if (!raw)
                return undefined;
            try {
                const lDoc = parseXmlStrict(dec.decode(raw), lp);
                const cSld = firstDirectChild(rootOf(lDoc), P_NS, 'cSld');
                const name = cSld?.getAttribute('name')?.trim();
                return name || undefined;
            }
            catch {
                return undefined;
            }
        }
    }
    return undefined;
}
/** Project `.pptx` bytes or already-unpacked `parts` into a flat `DocBlock[]` list compatible with `DocReader`. */
export async function projectPptx(source, options = {}) {
    const parts = source instanceof Uint8Array ? unpackPptx(source) : source;
    const slides = listSlides(parts);
    const domCache = options.domCache;
    const dirtySlideIds = options.dirtySlideIds;
    // Fast incremental slide-slice reuse when only specific slides were mutated
    const prevBySlideId = new Map();
    if (dirtySlideIds && options.previous && options.previous.length > 0) {
        let curId;
        let curSlice = [];
        for (const blk of options.previous) {
            if (blk.kind === 'slide') {
                if (curId !== undefined)
                    prevBySlideId.set(curId, curSlice);
                curId = blk.slideId;
                curSlice = [blk];
            }
            else if (curId !== undefined) {
                curSlice.push(blk);
            }
        }
        if (curId !== undefined)
            prevBySlideId.set(curId, curSlice);
    }
    const themeColors = parseThemeColors(parts);
    const slideSize = parseSlideSize(parts);
    const prevById = new Map((options.previous ?? []).map(b => [b.id, b]));
    const author = options.author ?? 'import';
    const updatedAt = options.updatedAt ?? new Date().toISOString();
    const rawBlocks = [];
    const usedIds = new Set();
    const registeredByMedia = new Map();
    const layoutNameCache = new Map();
    const cachedLayoutName = (slidePartPath, rels) => {
        for (const rel of rels.values()) {
            if (rel.external || rel.type !== REL_LAYOUT)
                continue;
            const layoutPath = resolvePartTarget(slidePartPath, rel.target);
            if (layoutNameCache.has(layoutPath))
                return layoutNameCache.get(layoutPath);
            const name = layoutDisplayName(parts, slidePartPath, rels);
            layoutNameCache.set(layoutPath, name);
            return name;
        }
        return undefined;
    };
    const uniqueId = (base) => {
        let id = base;
        let n = 2;
        while (usedIds.has(id))
            id = `${base}-${n++}`;
        usedIds.add(id);
        return id;
    };
    for (const slide of slides) {
        if (dirtySlideIds && !dirtySlideIds.has(slide.slideId)) {
            const prevSlice = prevBySlideId.get(slide.slideId);
            const header = prevSlice?.[0];
            if (prevSlice && header?.kind === 'slide' && header.index === slide.index) {
                for (const blk of prevSlice) {
                    usedIds.add(blk.id);
                    const { id, revision: _r, author: _a, updatedAt: _u, ...body } = blk;
                    rawBlocks.push({ id, body: body, reused: blk });
                }
                continue;
            }
        }
        const rawSlide = parts[slide.partPath];
        if (!rawSlide)
            continue;
        const slideDoc = domCache?.get(slide.partPath) ?? parseXmlStrict(dec.decode(rawSlide), slide.partPath);
        const rels = slideRelsEntries(parts, slide.partPath);
        const layout = cachedLayoutName(slide.partPath, rels);
        const bg = resolveSlideBgHex(slideDoc, themeColors);
        const notes = readSlideNotes(parts, slide.partPath);
        const slideHeaderEntry = {
            id: uniqueId(`sld-${slide.slideId}`),
            body: {
                kind: 'slide',
                slideId: slide.slideId,
                index: slide.index + 1,
                ...(layout ? { layout } : {}),
                ...(bg ? { bg } : {}),
                ...(notes ? { notes } : {}),
                ratio: slideSize.ratio,
            },
        };
        rawBlocks.push(slideHeaderEntry);
        const cSld = firstDirectChild(rootOf(slideDoc), P_NS, 'cSld');
        const spTree = cSld ? firstDirectChild(cSld, P_NS, 'spTree') : undefined;
        if (!spTree)
            continue;
        const children = [];
        let zIndex = 0;
        for (let c = spTree.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 1)
                continue;
            const el = c;
            if (el.namespaceURI !== P_NS)
                continue;
            if (el.localName === 'sp' || el.localName === 'graphicFrame' || el.localName === 'pic' || el.localName === 'grpSp') {
                children.push({ el, zIndex: zIndex++ });
            }
        }
        // Visual reading order: title/ctrTitle/subTitle first, then top-to-bottom, left-to-right
        children.sort((a, b) => {
            const rank = (el) => {
                if (el.localName !== 'sp')
                    return 2;
                const ph = placeholderType(el);
                if (ph === 'title' || ph === 'ctrTitle')
                    return 0;
                if (ph === 'subTitle')
                    return 1;
                return 2;
            };
            const ra = rank(a.el);
            const rb = rank(b.el);
            if (ra !== rb)
                return ra - rb;
            const pa = shapePosition(a.el);
            const pb = shapePosition(b.el);
            if (Math.abs(pa.y - pb.y) > 80000)
                return pa.y - pb.y;
            return pa.x - pb.x;
        });
        const collectedBoxes = [];
        let fallbackShapeIdx = 0;
        for (const { el, zIndex: shapeZ } of children) {
            const sid = shapeIdOf(el) || `x${++fallbackShapeIdx}`;
            const boxStyle = extractShapeBoxStyle(el, slideSize.w, slideSize.h, themeColors);
            const boxId = uniqueId(`bx-${slide.slideId}-${sid}`);
            if (el.localName === 'grpSp') {
                const blockId = uniqueId(`s${slide.slideId}-op${sid}`);
                rawBlocks.push({
                    id: blockId,
                    body: { kind: 'opaque', ooxmlKind: 'drawing', summary: '组合图形 · 只读保护，导出 .pptx 完整保留' },
                });
                if (boxStyle)
                    collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                continue;
            }
            if (el.localName === 'pic') {
                const blip = el.getElementsByTagNameNS(A_NS, 'blip')[0];
                const rId = blip ? attr(blip, R_NS, 'embed', 'r:embed') : '';
                const rel = rId ? rels.get(rId) : undefined;
                const mediaPath = rel && !rel.external && rel.type === REL_IMAGE
                    ? resolvePartTarget(slide.partPath, rel.target)
                    : undefined;
                const imgBytes = mediaPath ? parts[mediaPath] : undefined;
                const mime = mediaPath ? mimeFromPath(mediaPath) : undefined;
                if (imgBytes && mime) {
                    const cNvPr = el.getElementsByTagNameNS(P_NS, 'cNvPr')[0];
                    const alt = cNvPr?.getAttribute('descr') || cNvPr?.getAttribute('name') || '幻灯片图片';
                    let assetId = registeredByMedia.get(mediaPath);
                    if (!assetId) {
                        assetId = options.registerImage
                            ? await options.registerImage(imgBytes, mime)
                            : createHash('sha256').update(imgBytes).digest('hex');
                        registeredByMedia.set(mediaPath, assetId);
                    }
                    const blockId = uniqueId(`s${slide.slideId}-pic${sid}`);
                    rawBlocks.push({
                        id: blockId,
                        body: { kind: 'image', assetId, alt, caption: { id: uniqueId(`${blockId}-cap`), runs: [] } },
                    });
                    if (boxStyle)
                        collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                }
                else {
                    const blockId = uniqueId(`s${slide.slideId}-op${sid}`);
                    rawBlocks.push({
                        id: blockId,
                        body: { kind: 'opaque', ooxmlKind: 'drawing', summary: '矢量/内嵌图形对象 · 只读保护，导出 .pptx 完整保留' },
                    });
                    if (boxStyle)
                        collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                }
                continue;
            }
            if (el.localName === 'graphicFrame') {
                if (el.getElementsByTagNameNS(C_NS, 'chart').length > 0) {
                    const blockId = uniqueId(`s${slide.slideId}-op${sid}`);
                    rawBlocks.push({
                        id: blockId,
                        body: { kind: 'opaque', ooxmlKind: 'chart', summary: '原生图表 (Chart) · 只读保护，导出 .pptx 完整保留' },
                    });
                    if (boxStyle)
                        collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                    continue;
                }
                if (el.getElementsByTagNameNS(DGM_NS, 'relIds').length > 0) {
                    const blockId = uniqueId(`s${slide.slideId}-op${sid}`);
                    rawBlocks.push({
                        id: blockId,
                        body: { kind: 'opaque', ooxmlKind: 'smartart', summary: 'SmartArt 图形 · 只读保护，导出 .pptx 完整保留' },
                    });
                    if (boxStyle)
                        collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                    continue;
                }
                const tbl = el.getElementsByTagNameNS(A_NS, 'tbl')[0];
                if (tbl) {
                    const trs = directChildren(tbl, A_NS, 'tr');
                    const rowArrays = [];
                    let maxCols = 0;
                    for (let r = 0; r < trs.length; r++) {
                        const tcs = directChildren(trs[r], A_NS, 'tc');
                        const cells = [];
                        for (let c = 0; c < tcs.length; c++) {
                            const tc = tcs[c];
                            const txBody = firstDirectChild(tc, A_NS, 'txBody');
                            const p = txBody ? firstDirectChild(txBody, A_NS, 'p') : undefined;
                            const cellId = uniqueId(`s${slide.slideId}-tbl${sid}-r${r}-c${c}`);
                            const bgHex = cellFillHex(tc);
                            if (p) {
                                cells.push(extractDrawingLeaf(p, cellId, themeColors, bgHex).leaf);
                            }
                            else {
                                cells.push(bgHex ? { id: cellId, runs: [], bg: bgHex } : { id: cellId, runs: [] });
                            }
                        }
                        maxCols = Math.max(maxCols, cells.length);
                        if (cells.length > 0)
                            rowArrays.push(cells);
                    }
                    if (maxCols > 0 && rowArrays.length > 0) {
                        for (let r = 0; r < rowArrays.length; r++) {
                            while (rowArrays[r].length < maxCols) {
                                rowArrays[r].push({ id: uniqueId(`s${slide.slideId}-tbl${sid}-pad-${r}-${rowArrays[r].length}`), runs: [] });
                            }
                        }
                        const blockId = uniqueId(`s${slide.slideId}-tbl${sid}`);
                        rawBlocks.push({
                            id: blockId,
                            body: { kind: 'table', headers: true, rows: rowArrays },
                        });
                        if (boxStyle)
                            collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                        continue;
                    }
                }
                const blockId = uniqueId(`s${slide.slideId}-op${sid}`);
                rawBlocks.push({
                    id: blockId,
                    body: { kind: 'opaque', ooxmlKind: 'other', summary: '原生嵌入对象 · 只读保护，导出 .pptx 完整保留' },
                });
                if (boxStyle)
                    collectedBoxes.push({ zIndex: shapeZ, box: { id: boxId, ...boxStyle, blockIds: [blockId] } });
                continue;
            }
            // Text shape (<p:sp>) or decorative shape
            const paras = getShapeParagraphs(el);
            const ph = placeholderType(el);
            const shapeBlockIds = [];
            const shapeParaMeta = [];
            for (let pIdx = 0; pIdx < paras.length; pIdx++) {
                const blockId = uniqueId(`s${slide.slideId}-sp${sid}-p${pIdx}`);
                const leafId = uniqueId(`${blockId}-L`);
                const { leaf, maxFontPt } = extractDrawingLeaf(paras[pIdx], leafId, themeColors);
                const hasText = leaf.runs.some(r => ('text' in r ? r.text.trim().length > 0 : false));
                if (!hasText)
                    continue;
                if (ph === 'title' || ph === 'ctrTitle') {
                    rawBlocks.push({ id: blockId, body: { kind: 'heading', level: 1, leaf } });
                }
                else if (ph === 'subTitle' || maxFontPt >= 24) {
                    rawBlocks.push({ id: blockId, body: { kind: 'heading', level: 2, leaf } });
                }
                else {
                    rawBlocks.push({ id: blockId, body: { kind: 'paragraph', leaf } });
                }
                shapeBlockIds.push(blockId);
                shapeParaMeta.push(extractParaMeta(paras[pIdx], maxFontPt));
            }
            if (boxStyle) {
                if (shapeBlockIds.length > 0) {
                    collectedBoxes.push({
                        zIndex: shapeZ,
                        box: { id: boxId, ...boxStyle, blockIds: shapeBlockIds, paraMeta: shapeParaMeta },
                    });
                }
                else if (boxStyle.fill || boxStyle.border) {
                    collectedBoxes.push({
                        zIndex: shapeZ,
                        box: { id: boxId, ...boxStyle, blockIds: [] },
                    });
                }
            }
        }
        if (collectedBoxes.length > 0) {
            collectedBoxes.sort((a, b) => a.zIndex - b.zIndex);
            slideHeaderEntry.body.boxes = collectedBoxes.map(entry => entry.box).slice(0, 120);
        }
    }
    // Fallback: guarantee non-empty block array
    if (rawBlocks.length === 0) {
        rawBlocks.push({
            id: 'sld-empty',
            body: { kind: 'slide', slideId: '256', index: 1, layout: 'Blank' },
        });
    }
    return rawBlocks.map(({ id, body, reused }) => {
        if (reused)
            return reused;
        const clean = validateBody(body);
        const prev = prevById.get(id);
        if (prev) {
            const { id: _i, revision: _r, author: _a, updatedAt: _u, ...prevBody } = prev;
            if (JSON.stringify(prevBody) === JSON.stringify(clean)) {
                return prev;
            }
        }
        const revision = prev ? prev.revision + 1 : 1;
        return { ...clean, id, revision, author, updatedAt };
    });
}
//# sourceMappingURL=pptx-project.js.map