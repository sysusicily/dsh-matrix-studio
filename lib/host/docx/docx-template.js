/**
 * Built-in minimal valid `.docx` template and OOXML element builders.
 *
 * Enforces real-world Word/WPS/LibreOffice fidelity rules by construction:
 * - Explicit `w:eastAsia` CJK font mapping alongside Latin `w:ascii`/`w:hAnsi`
 * - A4 page size (11906 x 16838 dxa) with standard 1-inch (1440 dxa) margins
 * - Heading1..Heading6 with explicit `w:outlineLvl` for Word Navigation Pane
 * - Tables with explicit DXA `w:tblW`, `w:tblGrid`, cell `w:tcW`, and `w:shd w:val="clear"`
 */
import { randomBytes } from 'node:crypto';
import { zipSync } from 'fflate';
export const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
export const W14_NS = 'http://schemas.microsoft.com/office/word/2010/wordml';
export const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
export const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
export const PIC_NS = 'http://schemas.openxmlformats.org/drawingml/2006/picture';
export const XML_NS = 'http://www.w3.org/XML/1998/namespace';
export const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const encoder = new TextEncoder();
/** Generate a non-zero 8-hex-digit Word `w14:paraId`. */
export function newParaId(used) {
    for (;;) {
        const id = randomBytes(4).toString('hex').toUpperCase();
        if (id === '00000000' || id === 'FFFFFFFF')
            continue;
        if (!used || !used.has(id)) {
            used?.add(id);
            return id;
        }
    }
}
function escapeXml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}
const CONTENT_TYPES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Default Extension="jpeg" ContentType="image/jpeg"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Default Extension="webp" ContentType="image/webp"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>`;
const ROOT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;
const DOCUMENT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>`;
const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="${W_NS}">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:color w:val="1F2933"/>
        <w:lang w:val="en-US" w:eastAsia="zh-CN"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="160" w:line="300" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:keepNext/><w:spacing w:before="320" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="102A43"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="185ABD"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:keepNext/><w:spacing w:before="220" w:after="100"/><w:outlineLvl w:val="2"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="1B302D"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading4">
    <w:name w:val="heading 4"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:pPr><w:keepNext/><w:spacing w:before="180" w:after="80"/><w:outlineLvl w:val="3"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="334E68"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading5">
    <w:name w:val="heading 5"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:pPr><w:keepNext/><w:outlineLvl w:val="4"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading6">
    <w:name w:val="heading 6"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:pPr><w:keepNext/><w:outlineLvl w:val="5"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="586D68"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Quote">
    <w:name w:val="Quote"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:ind w:left="360"/>
      <w:pBdr><w:left w:val="single" w:sz="18" w:space="10" w:color="185ABD"/></w:pBdr>
    </w:pPr>
    <w:rPr><w:i/><w:color w:val="486581"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Code">
    <w:name w:val="Code"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:shd w:val="clear" w:color="auto" w:fill="F4F6F8"/>
      <w:ind w:left="180" w:right="180"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/>
      <w:sz w:val="20"/><w:szCs w:val="20"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph">
    <w:name w:val="List Paragraph"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:ind w:left="420"/></w:pPr>
  </w:style>
  <w:style w:type="table" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:tblPr>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="C9D6E2"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="C9D6E2"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="C9D6E2"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="C9D6E2"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="C9D6E2"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="C9D6E2"/>
      </w:tblBorders>
    </w:tblPr>
  </w:style>
</w:styles>`;
const NUMBERING_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="${W_NS}">
  <w:abstractNum w:abstractNumId="1">
    <w:lvl w:ilvl="0">
      <w:start w:val="1"/>
      <w:numFmt w:val="bullet"/>
      <w:lvlText w:val="•"/>
      <w:lvlJc w:val="left"/>
      <w:pPr><w:ind w:left="420" w:hanging="240"/></w:pPr>
    </w:lvl>
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="2">
    <w:lvl w:ilvl="0">
      <w:start w:val="1"/>
      <w:numFmt w:val="decimal"/>
      <w:lvlText w:val="%1."/>
      <w:lvlJc w:val="left"/>
      <w:pPr><w:ind w:left="420" w:hanging="240"/></w:pPr>
    </w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num>
  <w:num w:numId="2"><w:abstractNumId w:val="2"/></w:num>
</w:numbering>`;
const SETTINGS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="${W_NS}">
  <w:defaultTabStop w:val="420"/>
  <w:compat>
    <w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/>
  </w:compat>
</w:settings>`;
/** Build in-memory OPC parts for a valid minimal `.docx` with one initial paragraph (no zip). */
export function createBlankDocxParts(initialText = '') {
    const paraId = newParaId();
    const runXml = initialText.length > 0
        ? `<w:r><w:t xml:space="preserve">${escapeXml(initialText)}</w:t></w:r>`
        : '';
    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="${W_NS}" xmlns:w14="${W14_NS}" xmlns:r="${R_NS}" xmlns:wp="${WP_NS}" xmlns:a="${A_NS}" xmlns:pic="${PIC_NS}">
  <w:body>
    <w:p w14:paraId="${paraId}">${runXml}</w:p>
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;
    return {
        '[Content_Types].xml': encoder.encode(CONTENT_TYPES_XML),
        '_rels/.rels': encoder.encode(ROOT_RELS_XML),
        'word/_rels/document.xml.rels': encoder.encode(DOCUMENT_RELS_XML),
        'word/styles.xml': encoder.encode(STYLES_XML),
        'word/numbering.xml': encoder.encode(NUMBERING_XML),
        'word/settings.xml': encoder.encode(SETTINGS_XML),
        'word/document.xml': encoder.encode(documentXml),
    };
}
/** Create a valid minimal `.docx` binary with one initial paragraph. */
export function createBlankDocx(initialText = '') {
    return zipSync(createBlankDocxParts(initialText), { level: 1 });
}
function wEl(xmlDoc, localName) {
    return xmlDoc.createElementNS(W_NS, `w:${localName}`);
}
function setWAttr(el, localName, value) {
    el.setAttributeNS(W_NS, `w:${localName}`, value);
}
export function appendTextWithBreaks(xmlDoc, runEl, text) {
    const parts = text.split('\n');
    parts.forEach((part, idx) => {
        if (idx > 0)
            runEl.appendChild(wEl(xmlDoc, 'br'));
        if (part.length > 0 || parts.length === 1) {
            const t = wEl(xmlDoc, 't');
            if (/^\s|\s$/.test(part) || /\s{2,}/.test(part)) {
                t.setAttributeNS(XML_NS, 'xml:space', 'preserve');
            }
            t.appendChild(xmlDoc.createTextNode(part));
            runEl.appendChild(t);
        }
    });
}
export function buildRunElement(xmlDoc, input) {
    const r = wEl(xmlDoc, 'r');
    const hasProps = input.bold || input.italic || input.underline || input.strike
        || input.color !== undefined || input.highlight !== undefined || input.fontSize !== undefined;
    if (hasProps) {
        const rPr = wEl(xmlDoc, 'rPr');
        if (input.bold)
            rPr.appendChild(wEl(xmlDoc, 'b'));
        if (input.italic)
            rPr.appendChild(wEl(xmlDoc, 'i'));
        if (input.underline) {
            const u = wEl(xmlDoc, 'u');
            setWAttr(u, 'val', 'single');
            rPr.appendChild(u);
        }
        if (input.strike)
            rPr.appendChild(wEl(xmlDoc, 'strike'));
        if (input.color) {
            const c = wEl(xmlDoc, 'color');
            setWAttr(c, 'val', input.color.replace(/^#/, '').toUpperCase());
            rPr.appendChild(c);
        }
        if (input.highlight) {
            const h = wEl(xmlDoc, 'highlight');
            setWAttr(h, 'val', input.highlight);
            rPr.appendChild(h);
        }
        if (input.fontSize !== undefined) {
            const halfPts = String(Math.round(input.fontSize * 2));
            const sz = wEl(xmlDoc, 'sz');
            setWAttr(sz, 'val', halfPts);
            const szCs = wEl(xmlDoc, 'szCs');
            setWAttr(szCs, 'val', halfPts);
            rPr.appendChild(sz);
            rPr.appendChild(szCs);
        }
        r.appendChild(rPr);
    }
    appendTextWithBreaks(xmlDoc, r, input.text);
    return r;
}
function buildParagraph(xmlDoc, paraId, options) {
    const p = wEl(xmlDoc, 'p');
    p.setAttributeNS(W14_NS, 'w14:paraId', paraId);
    if (options.styleId || options.align || options.numId) {
        const pPr = wEl(xmlDoc, 'pPr');
        if (options.styleId) {
            const pStyle = wEl(xmlDoc, 'pStyle');
            setWAttr(pStyle, 'val', options.styleId);
            pPr.appendChild(pStyle);
        }
        if (options.numId) {
            const numPr = wEl(xmlDoc, 'numPr');
            const ilvl = wEl(xmlDoc, 'ilvl');
            setWAttr(ilvl, 'val', '0');
            const numId = wEl(xmlDoc, 'numId');
            setWAttr(numId, 'val', options.numId);
            numPr.appendChild(ilvl);
            numPr.appendChild(numId);
            pPr.appendChild(numPr);
        }
        if (options.align) {
            const jc = wEl(xmlDoc, 'jc');
            setWAttr(jc, 'val', options.align === 'justify' ? 'both' : options.align);
            pPr.appendChild(jc);
        }
        p.appendChild(pPr);
    }
    for (const run of options.runs) {
        p.appendChild(buildRunElement(xmlDoc, run));
    }
    return p;
}
function buildTable(xmlDoc, headers, rows, allocateParaId) {
    const tbl = wEl(xmlDoc, 'tbl');
    const colCount = headers?.length ?? rows[0]?.length ?? 1;
    const totalWidth = 9026; // A4 usable width: 11906 - 2 * 1440 dxa
    const colWidth = Math.max(600, Math.floor(totalWidth / colCount));
    const tblPr = wEl(xmlDoc, 'tblPr');
    const tblStyle = wEl(xmlDoc, 'tblStyle');
    setWAttr(tblStyle, 'val', 'TableGrid');
    tblPr.appendChild(tblStyle);
    const tblW = wEl(xmlDoc, 'tblW');
    setWAttr(tblW, 'w', String(totalWidth));
    setWAttr(tblW, 'type', 'dxa');
    tblPr.appendChild(tblW);
    tbl.appendChild(tblPr);
    const tblGrid = wEl(xmlDoc, 'tblGrid');
    for (let c = 0; c < colCount; c++) {
        const gridCol = wEl(xmlDoc, 'gridCol');
        setWAttr(gridCol, 'w', String(colWidth));
        tblGrid.appendChild(gridCol);
    }
    tbl.appendChild(tblGrid);
    const allRows = [];
    if (headers)
        allRows.push({ cells: headers, isHeader: true });
    for (const row of rows)
        allRows.push({ cells: row, isHeader: false });
    for (const { cells, isHeader } of allRows) {
        const tr = wEl(xmlDoc, 'tr');
        if (isHeader) {
            const trPr = wEl(xmlDoc, 'trPr');
            trPr.appendChild(wEl(xmlDoc, 'tblHeader'));
            tr.appendChild(trPr);
        }
        for (const cellText of cells) {
            const tc = wEl(xmlDoc, 'tc');
            const tcPr = wEl(xmlDoc, 'tcPr');
            const tcW = wEl(xmlDoc, 'tcW');
            setWAttr(tcW, 'w', String(colWidth));
            setWAttr(tcW, 'type', 'dxa');
            tcPr.appendChild(tcW);
            if (isHeader) {
                const shd = wEl(xmlDoc, 'shd');
                setWAttr(shd, 'val', 'clear');
                setWAttr(shd, 'color', 'auto');
                setWAttr(shd, 'fill', 'EEF4FA');
                tcPr.appendChild(shd);
            }
            tc.appendChild(tcPr);
            const p = buildParagraph(xmlDoc, allocateParaId(), {
                runs: [{ text: cellText, ...(isHeader ? { bold: true } : {}) }],
            });
            tc.appendChild(p);
            tr.appendChild(tc);
        }
        tbl.appendChild(tr);
    }
    return tbl;
}
export function buildImageParagraph(xmlDoc, paraId, info) {
    const p = wEl(xmlDoc, 'p');
    p.setAttributeNS(W14_NS, 'w14:paraId', paraId);
    const r = wEl(xmlDoc, 'r');
    const drawing = wEl(xmlDoc, 'drawing');
    const inline = xmlDoc.createElementNS(WP_NS, 'wp:inline');
    const extent = xmlDoc.createElementNS(WP_NS, 'wp:extent');
    extent.setAttribute('cx', String(info.cx));
    extent.setAttribute('cy', String(info.cy));
    inline.appendChild(extent);
    const docPr = xmlDoc.createElementNS(WP_NS, 'wp:docPr');
    docPr.setAttribute('id', String(info.docPrId));
    docPr.setAttribute('name', `Picture ${info.docPrId}`);
    docPr.setAttribute('descr', info.alt);
    inline.appendChild(docPr);
    const graphic = xmlDoc.createElementNS(A_NS, 'a:graphic');
    const graphicData = xmlDoc.createElementNS(A_NS, 'a:graphicData');
    graphicData.setAttribute('uri', PIC_NS);
    const pic = xmlDoc.createElementNS(PIC_NS, 'pic:pic');
    const nvPicPr = xmlDoc.createElementNS(PIC_NS, 'pic:nvPicPr');
    const cNvPr = xmlDoc.createElementNS(PIC_NS, 'pic:cNvPr');
    cNvPr.setAttribute('id', String(info.docPrId));
    cNvPr.setAttribute('name', `Picture ${info.docPrId}`);
    cNvPr.setAttribute('descr', info.alt);
    nvPicPr.appendChild(cNvPr);
    nvPicPr.appendChild(xmlDoc.createElementNS(PIC_NS, 'pic:cNvPicPr'));
    pic.appendChild(nvPicPr);
    const blipFill = xmlDoc.createElementNS(PIC_NS, 'pic:blipFill');
    const blip = xmlDoc.createElementNS(A_NS, 'a:blip');
    blip.setAttributeNS(R_NS, 'r:embed', info.rId);
    blipFill.appendChild(blip);
    const stretch = xmlDoc.createElementNS(A_NS, 'a:stretch');
    stretch.appendChild(xmlDoc.createElementNS(A_NS, 'a:fillRect'));
    blipFill.appendChild(stretch);
    pic.appendChild(blipFill);
    const spPr = xmlDoc.createElementNS(PIC_NS, 'pic:spPr');
    const xfrm = xmlDoc.createElementNS(A_NS, 'a:xfrm');
    const off = xmlDoc.createElementNS(A_NS, 'a:off');
    off.setAttribute('x', '0');
    off.setAttribute('y', '0');
    const ext = xmlDoc.createElementNS(A_NS, 'a:ext');
    ext.setAttribute('cx', String(info.cx));
    ext.setAttribute('cy', String(info.cy));
    xfrm.appendChild(off);
    xfrm.appendChild(ext);
    spPr.appendChild(xfrm);
    const prstGeom = xmlDoc.createElementNS(A_NS, 'a:prstGeom');
    prstGeom.setAttribute('prst', 'rect');
    prstGeom.appendChild(xmlDoc.createElementNS(A_NS, 'a:avLst'));
    spPr.appendChild(prstGeom);
    pic.appendChild(spPr);
    graphicData.appendChild(pic);
    graphic.appendChild(graphicData);
    inline.appendChild(graphic);
    drawing.appendChild(inline);
    r.appendChild(drawing);
    p.appendChild(r);
    return p;
}
/** Build one or more OOXML body nodes from a structured `DocxBlockInput`. */
export async function buildOoxmlElements(xmlDoc, block, helpers) {
    switch (block.kind) {
        case 'pageBreak': {
            const p = wEl(xmlDoc, 'p');
            p.setAttributeNS(W14_NS, 'w14:paraId', helpers.allocateParaId());
            const r = wEl(xmlDoc, 'r');
            const br = wEl(xmlDoc, 'br');
            setWAttr(br, 'type', 'page');
            r.appendChild(br);
            p.appendChild(r);
            return [p];
        }
        case 'heading': {
            const runs = block.runs ?? [{ text: block.text ?? '' }];
            return [buildParagraph(xmlDoc, helpers.allocateParaId(), { styleId: `Heading${block.level}`, align: block.align, runs })];
        }
        case 'paragraph':
        case 'quote':
        case 'code': {
            const runs = block.runs ?? [{ text: block.text ?? '' }];
            const styleId = block.kind === 'quote' ? 'Quote' : block.kind === 'code' ? 'Code' : undefined;
            return [buildParagraph(xmlDoc, helpers.allocateParaId(), { styleId, align: block.align, runs })];
        }
        case 'list': {
            const numId = block.ordered ? '2' : '1';
            return block.items.map(text => buildParagraph(xmlDoc, helpers.allocateParaId(), {
                styleId: 'ListParagraph',
                numId,
                runs: [{ text }],
            }));
        }
        case 'table':
            return [buildTable(xmlDoc, block.headers, block.rows, helpers.allocateParaId)];
        case 'image': {
            if (!helpers.embedImage)
                throw new Error('image-embed-unavailable');
            const embedded = await helpers.embedImage(block.imageSrc, block.alt, block.widthPx, block.heightPx);
            return [buildImageParagraph(xmlDoc, helpers.allocateParaId(), embedded)];
        }
    }
}
//# sourceMappingURL=docx-template.js.map