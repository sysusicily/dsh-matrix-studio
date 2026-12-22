/**
 * Built-in 16:9 Chinese widescreen `.pptx` OPC package generator and
 * structured slide XML builder.
 *
 * Every run explicitly declares `<a:ea typeface="Microsoft YaHei"/>` so CJK
 * text renders cleanly across PowerPoint, WPS, Keynote, and LibreOffice.
 */
import { zipSync } from 'fflate';
export const SLIDE_W = 12192000; // 13.333 in (16:9)
export const SLIDE_H = 6858000; // 7.5 in (16:9)
const MARGIN_X = 762000; // ~0.83 in
const CONTENT_W = SLIDE_W - MARGIN_X * 2;
export const PPTX_THEMES = {
    business: {
        bg: 'FFFFFF',
        coverBg: '102A43',
        coverInk: 'FFFFFF',
        coverSub: 'BCCCDC',
        accent: '185ABD',
        accent2: '2B7CD3',
        ink: '1F2933',
        inkSoft: '52606D',
        cardBg: 'F0F4F8',
        tableHeaderBg: '185ABD',
        tableHeaderInk: 'FFFFFF',
        tableStripeBg: 'F5F8FB',
        border: 'D9E2EC',
    },
    dark: {
        bg: '0F172A',
        coverBg: '020617',
        coverInk: 'F8FAFC',
        coverSub: '94A3B8',
        accent: '38BDF8',
        accent2: '818CF8',
        ink: 'F1F5F9',
        inkSoft: 'CBD5E1',
        cardBg: '1E293B',
        tableHeaderBg: '1E3A5F',
        tableHeaderInk: 'F8FAFC',
        tableStripeBg: '162032',
        border: '334155',
    },
    warm: {
        bg: 'FFFDF9',
        coverBg: '7C2D12',
        coverInk: 'FFF7ED',
        coverSub: 'FED7AA',
        accent: 'D24726',
        accent2: 'EA580C',
        ink: '292524',
        inkSoft: '57534E',
        cardBg: 'FFF4ED',
        tableHeaderBg: 'D24726',
        tableHeaderInk: 'FFFFFF',
        tableStripeBg: 'FFF7F2',
        border: 'F0D6CF',
    },
    minimal: {
        bg: 'FFFFFF',
        coverBg: 'F8FAFC',
        coverInk: '0F172A',
        coverSub: '475569',
        accent: '0F172A',
        accent2: '64748B',
        ink: '1E293B',
        inkSoft: '475569',
        cardBg: 'F1F5F9',
        tableHeaderBg: '1E293B',
        tableHeaderInk: 'FFFFFF',
        tableStripeBg: 'F8FAFC',
        border: 'E2E8F0',
    },
};
const enc = new TextEncoder();
export function escXml(text) {
    return text
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&apos;');
}
function rPrXml(opts) {
    const sz = Math.round((opts.sizePt ?? 16) * 100);
    const b = opts.bold ? ' b="1"' : '';
    const i = opts.italic ? ' i="1"' : '';
    const color = (opts.color ?? '1F2933').replace(/^#/, '').toUpperCase();
    const eaFont = escXml(opts.font ?? 'Microsoft YaHei');
    return `<a:rPr lang="zh-CN" altLang="en-US" sz="${sz}"${b}${i} dirty="0">`
        + `<a:solidFill><a:srgbClr val="${color}"/></a:solidFill>`
        + `<a:latin typeface="${eaFont}"/>`
        + `<a:ea typeface="${eaFont}"/>`
        + `<a:cs typeface="${eaFont}"/>`
        + `</a:rPr>`;
}
function textParaXml(text, opts = {}) {
    const algn = opts.align ? ` algn="${opts.align}"` : '';
    const pPrChildren = [];
    if (opts.lineSpacingPct) {
        pPrChildren.push(`<a:lnSpc><a:spcPct val="${Math.round(opts.lineSpacingPct * 1000)}"/></a:lnSpc>`);
    }
    if (opts.spaceAfterPt !== undefined) {
        pPrChildren.push(`<a:spcAft><a:spcPts val="${Math.round(opts.spaceAfterPt * 100)}"/></a:spcAft>`);
    }
    if (opts.bullet) {
        pPrChildren.push(`<a:buChar char="•"/>`);
    }
    else {
        pPrChildren.push(`<a:buNone/>`);
    }
    const mar = opts.bullet ? ' marL="285750" indent="-228600"' : '';
    const pPr = `<a:pPr${algn}${mar}>${pPrChildren.join('')}</a:pPr>`;
    const rPr = rPrXml({ sizePt: opts.sizePt, bold: opts.bold, italic: opts.italic, color: opts.color });
    const lines = text.split(/\r?\n/);
    const content = lines.map((line, idx) => `${idx > 0 ? '<a:br/>' : ''}<a:r>${rPr}<a:t>${escXml(line)}</a:t></a:r>`).join('');
    return `<a:p>${pPr}${content}<a:endParaRPr lang="zh-CN" sz="${Math.round((opts.sizePt ?? 16) * 100)}"/></a:p>`;
}
function shapeXml(opts) {
    const ph = opts.phType ? `<p:nvPr><p:ph type="${escXml(opts.phType)}"/></p:nvPr>` : `<p:nvPr/>`;
    const fillXml = opts.fill
        ? `<a:solidFill><a:srgbClr val="${opts.fill.replace(/^#/, '').toUpperCase()}"/></a:solidFill>`
        : `<a:noFill/>`;
    const lnXml = opts.lineColor
        ? `<a:ln w="12700"><a:solidFill><a:srgbClr val="${opts.lineColor.replace(/^#/, '').toUpperCase()}"/></a:solidFill></a:ln>`
        : `<a:ln><a:noFill/></a:ln>`;
    const anchor = opts.valign ?? 't';
    const lIns = opts.padLr ?? 91440;
    const tIns = opts.padTb ?? 45720;
    const geom = opts.geom ?? 'rect';
    return `<p:sp>`
        + `<p:nvSpPr><p:cNvPr id="${opts.id}" name="${escXml(opts.name)}"/><p:cNvSpPr txBox="1"/>${ph}</p:nvSpPr>`
        + `<p:spPr>`
        + `<a:xfrm><a:off x="${Math.round(opts.x)}" y="${Math.round(opts.y)}"/><a:ext cx="${Math.round(opts.cx)}" cy="${Math.round(opts.cy)}"/></a:xfrm>`
        + `<a:prstGeom prst="${geom}"><a:avLst/></a:prstGeom>`
        + fillXml
        + lnXml
        + `</p:spPr>`
        + `<p:txBody>`
        + `<a:bodyPr wrap="square" anchor="${anchor}" lIns="${lIns}" rIns="${lIns}" tIns="${tIns}" bIns="${tIns}"><a:noAutofit/></a:bodyPr>`
        + `<a:lstStyle/>`
        + opts.paras.join('')
        + `</p:txBody>`
        + `</p:sp>`;
}
function tableXml(opts) {
    const colCount = opts.headers?.length ?? opts.rows[0]?.length ?? 1;
    const colW = Math.floor(opts.cx / colCount);
    const totalRows = (opts.headers ? 1 : 0) + opts.rows.length;
    const rowH = Math.max(400000, Math.floor(opts.cy / Math.max(1, totalRows)));
    const gridCols = Array.from({ length: colCount }, () => `<a:gridCol w="${colW}"/>`).join('');
    const cellXml = (text, isHeader, fillHex) => {
        const borderHex = opts.palette.border;
        const ln = (tag) => `<a:${tag} w="6350" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:srgbClr val="${borderHex}"/></a:solidFill></a:${tag}>`;
        return `<a:tc>`
            + `<a:txBody><a:bodyPr/><a:lstStyle/>`
            + textParaXml(text, {
                sizePt: isHeader ? 13 : 12.5,
                bold: isHeader,
                color: isHeader ? opts.palette.tableHeaderInk : opts.palette.ink,
                align: 'l',
            })
            + `</a:txBody>`
            + `<a:tcPr marL="91440" marR="91440" marT="54864" marB="54864" anchor="ctr">`
            + ln('lnL') + ln('lnR') + ln('lnT') + ln('lnB')
            + `<a:solidFill><a:srgbClr val="${fillHex}"/></a:solidFill>`
            + `</a:tcPr>`
            + `</a:tc>`;
    };
    const trs = [];
    if (opts.headers) {
        trs.push(`<a:tr h="${rowH}">${opts.headers.map(h => cellXml(h, true, opts.palette.tableHeaderBg)).join('')}</a:tr>`);
    }
    opts.rows.forEach((row, rIdx) => {
        const fill = rIdx % 2 === 1 ? opts.palette.tableStripeBg : opts.palette.bg;
        trs.push(`<a:tr h="${rowH}">${row.map(c => cellXml(c, false, fill)).join('')}</a:tr>`);
    });
    return `<p:graphicFrame>`
        + `<p:nvGraphicFramePr><p:cNvPr id="${opts.id}" name="${escXml(opts.name)}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>`
        + `<p:xfrm><a:off x="${Math.round(opts.x)}" y="${Math.round(opts.y)}"/><a:ext cx="${Math.round(opts.cx)}" cy="${Math.round(rowH * totalRows)}"/></p:xfrm>`
        + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">`
        + `<a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${gridCols}</a:tblGrid>${trs.join('')}</a:tbl>`
        + `</a:graphicData></a:graphic>`
        + `</p:graphicFrame>`;
}
function picXml(opts) {
    return `<p:pic>`
        + `<p:nvPicPr><p:cNvPr id="${opts.id}" name="${escXml(opts.name)}" descr="${escXml(opts.alt)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>`
        + `<p:blipFill><a:blip r:embed="${escXml(opts.rId)}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>`
        + `<p:spPr><a:xfrm><a:off x="${Math.round(opts.x)}" y="${Math.round(opts.y)}"/><a:ext cx="${Math.round(opts.cx)}" cy="${Math.round(opts.cy)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>`
        + `</p:pic>`;
}
function slideEnvelope(bgHex, children) {
    const bg = bgHex
        ? `<p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bgHex.replace(/^#/, '').toUpperCase()}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>`
        : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" `
        + `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" `
        + `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">`
        + `<p:cSld>${bg}`
        + `<p:spTree>`
        + `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>`
        + `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>`
        + children.join('')
        + `</p:spTree></p:cSld>`
        + `<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>`
        + `</p:sld>`;
}
export function layoutIndexFor(layout) {
    switch (layout) {
        case 'title': return 1;
        case 'twoColumn': return 3;
        case 'section': return 4;
        case 'blank': return 5;
        default: return 2;
    }
}
/** Build a clean 16:9 DrawingML slide XML from structured slide input. */
export function buildSlideXml(input, themeName = 'business', options = {}) {
    const palette = PPTX_THEMES[themeName] ?? PPTX_THEMES.business;
    const layout = input.layout ?? 'bullets';
    let nextId = 2;
    const id = () => nextId++;
    const shapes = [];
    const addHeader = (title, light = false) => {
        if (!title)
            return;
        shapes.push(shapeXml({
            id: id(), name: 'Slide Title', phType: 'title',
            x: MARGIN_X, y: 420000, cx: CONTENT_W, cy: 760000, valign: 'ctr',
            paras: [textParaXml(title, { sizePt: 26, bold: true, color: light ? palette.coverInk : palette.ink })],
        }));
        // Subtle accent bar under heading
        shapes.push(shapeXml({
            id: id(), name: 'Accent Bar',
            x: MARGIN_X, y: 1210000, cx: 920000, cy: 52000,
            fill: palette.accent, paras: [textParaXml('', { sizePt: 6 })],
            padLr: 0, padTb: 0,
        }));
    };
    let bgHex = input.background;
    if (layout === 'title') {
        bgHex ??= palette.coverBg;
        shapes.push(shapeXml({
            id: id(), name: 'Cover Accent',
            x: MARGIN_X, y: 2150000, cx: 1100000, cy: 70000,
            fill: palette.accent2, paras: [textParaXml('', { sizePt: 6 })], padLr: 0, padTb: 0,
        }));
        shapes.push(shapeXml({
            id: id(), name: 'Title', phType: 'ctrTitle',
            x: MARGIN_X, y: 2380000, cx: CONTENT_W, cy: 1350000, valign: 'ctr',
            paras: [textParaXml(input.title || '未命名演示文稿', { sizePt: 40, bold: true, color: palette.coverInk })],
        }));
        if (input.subtitle || input.body) {
            shapes.push(shapeXml({
                id: id(), name: 'Subtitle', phType: 'subTitle',
                x: MARGIN_X, y: 3820000, cx: CONTENT_W, cy: 880000, valign: 't',
                paras: [textParaXml(input.subtitle || input.body || '', { sizePt: 20, color: palette.coverSub })],
            }));
        }
        return slideEnvelope(bgHex, shapes);
    }
    if (layout === 'section') {
        bgHex ??= palette.accent;
        shapes.push(shapeXml({
            id: id(), name: 'Section Title', phType: 'title',
            x: MARGIN_X, y: 2500000, cx: CONTENT_W, cy: 1200000, valign: 'ctr',
            paras: [textParaXml(input.title || '章节标题', { sizePt: 36, bold: true, color: 'FFFFFF' })],
        }));
        if (input.subtitle || input.body) {
            shapes.push(shapeXml({
                id: id(), name: 'Section Subtitle', phType: 'subTitle',
                x: MARGIN_X, y: 3750000, cx: CONTENT_W, cy: 700000, valign: 't',
                paras: [textParaXml(input.subtitle || input.body || '', { sizePt: 18, color: 'F1F5F9' })],
            }));
        }
        return slideEnvelope(bgHex, shapes);
    }
    bgHex ??= palette.bg;
    if (layout === 'twoColumn') {
        addHeader(input.title);
        const gap = 380000;
        const colW = Math.floor((CONTENT_W - gap) / 2);
        const leftParas = [];
        if (input.leftTitle)
            leftParas.push(textParaXml(input.leftTitle, { sizePt: 18, bold: true, color: palette.accent, spaceAfterPt: 10 }));
        for (const b of input.leftBullets ?? []) {
            leftParas.push(textParaXml(b, { sizePt: 15, color: palette.ink, bullet: true, spaceAfterPt: 8, lineSpacingPct: 130 }));
        }
        if (leftParas.length === 0)
            leftParas.push(textParaXml('', { sizePt: 14 }));
        shapes.push(shapeXml({
            id: id(), name: 'Left Column',
            x: MARGIN_X, y: 1560000, cx: colW, cy: 4600000,
            fill: palette.cardBg, geom: 'roundRect', padLr: 228600, padTb: 200000,
            paras: leftParas,
        }));
        const rightParas = [];
        if (input.rightTitle)
            rightParas.push(textParaXml(input.rightTitle, { sizePt: 18, bold: true, color: palette.accent2, spaceAfterPt: 10 }));
        for (const b of input.rightBullets ?? []) {
            rightParas.push(textParaXml(b, { sizePt: 15, color: palette.ink, bullet: true, spaceAfterPt: 8, lineSpacingPct: 130 }));
        }
        if (rightParas.length === 0)
            rightParas.push(textParaXml('', { sizePt: 14 }));
        shapes.push(shapeXml({
            id: id(), name: 'Right Column',
            x: MARGIN_X + colW + gap, y: 1560000, cx: colW, cy: 4600000,
            fill: palette.cardBg, geom: 'roundRect', padLr: 228600, padTb: 200000,
            paras: rightParas,
        }));
        return slideEnvelope(bgHex, shapes);
    }
    if (layout === 'table') {
        addHeader(input.title);
        const rows = input.rows && input.rows.length > 0 ? input.rows : [['示例数据', '—']];
        shapes.push(tableXml({
            id: id(), name: 'Data Table',
            x: MARGIN_X, y: 1560000, cx: CONTENT_W, cy: 4300000,
            headers: input.headers, rows, palette,
        }));
        if (input.body) {
            const capParas = input.body.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
            shapes.push(shapeXml({
                id: id(), name: 'Caption',
                x: MARGIN_X, y: 6000000, cx: CONTENT_W, cy: 480000,
                paras: (capParas.length > 0 ? capParas : ['']).map(line => textParaXml(line, { sizePt: 12, color: palette.inkSoft })),
            }));
        }
        return slideEnvelope(bgHex, shapes);
    }
    if (layout === 'kpi') {
        addHeader(input.title);
        const kpis = input.kpis && input.kpis.length > 0 ? input.kpis : [{ value: '—', label: '核心指标' }];
        const count = Math.min(kpis.length, 4);
        const gap = 280000;
        const cardW = Math.floor((CONTENT_W - gap * (count - 1)) / count);
        kpis.slice(0, 6).forEach((k, idx) => {
            const col = idx % count;
            const row = Math.floor(idx / count);
            const cx = cardW;
            const cy = kpis.length > count ? 2050000 : 2800000;
            const x = MARGIN_X + col * (cardW + gap);
            const y = kpis.length > count ? (1680000 + row * 2300000) : 2050000;
            const paras = [
                textParaXml(k.value, { sizePt: 34, bold: true, color: palette.accent, align: 'ctr', spaceAfterPt: 8 }),
                textParaXml(k.label, { sizePt: 16, bold: true, color: palette.ink, align: 'ctr', spaceAfterPt: 6 }),
            ];
            if (k.note)
                paras.push(textParaXml(k.note, { sizePt: 12, color: palette.inkSoft, align: 'ctr' }));
            shapes.push(shapeXml({
                id: id(), name: `KPI ${idx + 1}`,
                x, y, cx, cy, fill: palette.cardBg, lineColor: palette.border, geom: 'roundRect',
                valign: 'ctr', padLr: 160000, padTb: 160000, paras,
            }));
        });
        return slideEnvelope(bgHex, shapes);
    }
    if (layout === 'imageText') {
        addHeader(input.title);
        const textW = Math.floor(CONTENT_W * 0.48);
        const paras = [];
        if (input.body) {
            for (const line of input.body.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
                paras.push(textParaXml(line, { sizePt: 15, color: palette.ink, spaceAfterPt: 10, lineSpacingPct: 135 }));
            }
        }
        for (const b of input.bullets ?? []) {
            paras.push(textParaXml(b, { sizePt: 15, color: palette.ink, bullet: true, spaceAfterPt: 8, lineSpacingPct: 130 }));
        }
        if (paras.length === 0)
            paras.push(textParaXml('', { sizePt: 14 }));
        shapes.push(shapeXml({
            id: id(), name: 'Body Text',
            x: MARGIN_X, y: 1560000, cx: textW, cy: 4600000, paras,
        }));
        const imgX = MARGIN_X + textW + 400000;
        const imgMaxW = CONTENT_W - textW - 400000;
        const imgMaxH = 4400000;
        if (options.imageRId) {
            const ratio = (options.imageCx && options.imageCy) ? options.imageCx / options.imageCy : 16 / 10;
            let w = imgMaxW;
            let h = Math.round(w / ratio);
            if (h > imgMaxH) {
                h = imgMaxH;
                w = Math.round(h * ratio);
            }
            shapes.push(picXml({
                id: id(), name: 'Slide Image', alt: input.imageAlt || input.title || '幻灯片配图',
                rId: options.imageRId, x: imgX, y: 1620000, cx: w, cy: h,
            }));
        }
        else {
            shapes.push(shapeXml({
                id: id(), name: 'Image Placeholder',
                x: imgX, y: 1620000, cx: imgMaxW, cy: imgMaxH,
                fill: palette.cardBg, lineColor: palette.border, geom: 'roundRect', valign: 'ctr',
                paras: [textParaXml(input.imageAlt || '图片区域', { sizePt: 14, color: palette.inkSoft, align: 'ctr' })],
            }));
        }
        return slideEnvelope(bgHex, shapes);
    }
    if (layout === 'blank') {
        if (input.title)
            addHeader(input.title);
        if (input.body) {
            const bodyLines = input.body.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
            shapes.push(shapeXml({
                id: id(), name: 'Content',
                x: MARGIN_X, y: input.title ? 1560000 : MARGIN_X, cx: CONTENT_W, cy: 4600000,
                paras: (bodyLines.length > 0 ? bodyLines : ['']).map(line => textParaXml(line, { sizePt: 16, color: palette.ink, spaceAfterPt: 8, lineSpacingPct: 135 })),
            }));
        }
        return slideEnvelope(bgHex, shapes);
    }
    // Default: bullets
    addHeader(input.title);
    const paras = [];
    if (input.body) {
        for (const line of input.body.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
            paras.push(textParaXml(line, { sizePt: 16, color: palette.ink, spaceAfterPt: 12, lineSpacingPct: 135 }));
        }
    }
    for (const bullet of input.bullets ?? []) {
        paras.push(textParaXml(bullet, { sizePt: 16, color: palette.ink, bullet: true, spaceAfterPt: 10, lineSpacingPct: 135 }));
    }
    if (paras.length === 0)
        paras.push(textParaXml('', { sizePt: 16 }));
    shapes.push(shapeXml({
        id: id(), name: 'Content', phType: 'body',
        x: MARGIN_X, y: 1560000, cx: CONTENT_W, cy: 4650000, paras,
    }));
    return slideEnvelope(bgHex, shapes);
}
export function buildNotesSlideXml(notesText) {
    const paras = notesText.split(/\r?\n/).map(line => `<a:p><a:r><a:rPr lang="zh-CN" sz="1200"><a:latin typeface="Microsoft YaHei"/><a:ea typeface="Microsoft YaHei"/></a:rPr><a:t>${escXml(line)}</a:t></a:r></a:p>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" `
        + `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" `
        + `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">`
        + `<p:cSld><p:spTree>`
        + `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>`
        + `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>`
        + `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes Placeholder"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>`
        + `<p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp>`
        + `</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`;
}
export function buildSlideRelsXml(layoutIndex = 2, extras = []) {
    const rels = [
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout${layoutIndex}.xml"/>`,
        ...extras.map(r => `<Relationship Id="${escXml(r.id)}" Type="${escXml(r.type)}" Target="${escXml(r.target)}"/>`),
    ];
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`;
}
function slideLayoutXml(name, type) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" `
        + `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" `
        + `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="${escXml(type)}" preserve="1">`
        + `<p:cSld name="${escXml(name)}"><p:spTree>`
        + `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>`
        + `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>`
        + `</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
}
const LAYOUT_REL_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
    + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>`
    + `</Relationships>`;
const THEME_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="MatrixStudio">`
    + `<a:themeElements>`
    + `<a:clrScheme name="Office">`
    + `<a:dk1><a:sysClr val="windowText" lastClr="1F2933"/></a:dk1>`
    + `<a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>`
    + `<a:dk2><a:srgbClr val="102A43"/></a:dk2>`
    + `<a:lt2><a:srgbClr val="F0F4F8"/></a:lt2>`
    + `<a:accent1><a:srgbClr val="185ABD"/></a:accent1>`
    + `<a:accent2><a:srgbClr val="D24726"/></a:accent2>`
    + `<a:accent3><a:srgbClr val="15803D"/></a:accent3>`
    + `<a:accent4><a:srgbClr val="D97706"/></a:accent4>`
    + `<a:accent5><a:srgbClr val="6366F1"/></a:accent5>`
    + `<a:accent6><a:srgbClr val="0EA5E9"/></a:accent6>`
    + `<a:hlink><a:srgbClr val="185ABD"/></a:hlink>`
    + `<a:folHlink><a:srgbClr val="6D28D9"/></a:folHlink>`
    + `</a:clrScheme>`
    + `<a:fontScheme name="MatrixZh">`
    + `<a:majorFont><a:latin typeface="Calibri"/><a:ea typeface="Microsoft YaHei"/><a:cs typeface="Microsoft YaHei"/></a:majorFont>`
    + `<a:minorFont><a:latin typeface="Calibri"/><a:ea typeface="Microsoft YaHei"/><a:cs typeface="Microsoft YaHei"/></a:minorFont>`
    + `</a:fontScheme>`
    + `<a:fmtScheme name="Office">`
    + `<a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>`
    + `<a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>`
    + `<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>`
    + `<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>`
    + `</a:fmtScheme>`
    + `</a:themeElements></a:theme>`;
/** Build all in-memory OPC parts for a 16:9 Chinese widescreen `.pptx` package without zipping. */
export function createBlankPptxParts(title, theme = 'business') {
    const slide1 = buildSlideXml({
        layout: 'title',
        title: title?.trim() || '未命名演示文稿',
        subtitle: '矩阵工坊 · AI 协作演示文稿',
    }, theme);
    const layoutDefs = [
        { idx: 1, name: 'Title Slide', type: 'title' },
        { idx: 2, name: 'Title and Content', type: 'obj' },
        { idx: 3, name: 'Two Content', type: 'twoObj' },
        { idx: 4, name: 'Section Header', type: 'secHead' },
        { idx: 5, name: 'Blank', type: 'blank' },
    ];
    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`
        + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>`
        + `<Default Extension="xml" ContentType="application/xml"/>`
        + `<Default Extension="png" ContentType="image/png"/>`
        + `<Default Extension="jpeg" ContentType="image/jpeg"/>`
        + `<Default Extension="jpg" ContentType="image/jpeg"/>`
        + `<Default Extension="webp" ContentType="image/webp"/>`
        + `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>`
        + `<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>`
        + `<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>`
        + `<Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>`
        + `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>`
        + `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>`
        + layoutDefs.map(l => `<Override PartName="/ppt/slideLayouts/slideLayout${l.idx}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>`).join('')
        + `<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
        + `</Types>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
        + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>`
        + `</Relationships>`;
    const presentation = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" `
        + `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" `
        + `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">`
        + `<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>`
        + `<p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst>`
        + `<p:sldSz cx="${SLIDE_W}" cy="${SLIDE_H}" type="screen16x9"/>`
        + `<p:notesSz cx="6858000" cy="9144000"/>`
        + `</p:presentation>`;
    const presRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
        + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>`
        + `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>`
        + `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>`
        + `<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/viewProps" Target="viewProps.xml"/>`
        + `<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>`
        + `<Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/tableStyles" Target="tableStyles.xml"/>`
        + `</Relationships>`;
    const slideMaster = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" `
        + `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" `
        + `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">`
        + `<p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree>`
        + `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>`
        + `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>`
        + `</p:spTree></p:cSld>`
        + `<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>`
        + `<p:sldLayoutIdLst>`
        + layoutDefs.map(l => `<p:sldLayoutId id="${2147483648 + l.idx}" r:id="rId${l.idx}"/>`).join('')
        + `</p:sldLayoutIdLst>`
        + `</p:sldMaster>`;
    const masterRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
        + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
        + layoutDefs.map(l => `<Relationship Id="rId${l.idx}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout${l.idx}.xml"/>`).join('')
        + `<Relationship Id="rId${layoutDefs.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>`
        + `</Relationships>`;
    const files = {
        '[Content_Types].xml': enc.encode(contentTypes),
        '_rels/.rels': enc.encode(rootRels),
        'ppt/presentation.xml': enc.encode(presentation),
        'ppt/_rels/presentation.xml.rels': enc.encode(presRels),
        'ppt/presProps.xml': enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentationPr xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`),
        'ppt/viewProps.xml': enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:viewPr xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`),
        'ppt/tableStyles.xml': enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`),
        'ppt/theme/theme1.xml': enc.encode(THEME_XML),
        'ppt/slideMasters/slideMaster1.xml': enc.encode(slideMaster),
        'ppt/slideMasters/_rels/slideMaster1.xml.rels': enc.encode(masterRels),
        'ppt/slides/slide1.xml': enc.encode(slide1),
        'ppt/slides/_rels/slide1.xml.rels': enc.encode(buildSlideRelsXml(1)),
    };
    for (const l of layoutDefs) {
        files[`ppt/slideLayouts/slideLayout${l.idx}.xml`] = enc.encode(slideLayoutXml(l.name, l.type));
        files[`ppt/slideLayouts/_rels/slideLayout${l.idx}.xml.rels`] = enc.encode(LAYOUT_REL_XML);
    }
    return files;
}
/** Create a complete, valid 16:9 Chinese widescreen `.pptx` package in memory. */
export function createBlankPptx(title, theme = 'business') {
    return zipSync(createBlankPptxParts(title, theme), { level: 1 });
}
//# sourceMappingURL=pptx-template.js.map