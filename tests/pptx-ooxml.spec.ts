import { describe, expect, it } from 'vitest'
import { zipSync } from 'fflate'
import { buildSlideXml, createBlankPptx, SLIDE_H, SLIDE_W } from '../src/host/pptx/pptx-template.js'
import {
  addSlideToDeck, applyStyleToPptxTableCells, deleteSlideFromDeck, duplicateSlideInDeck,
  drawingParagraphFlatText, findShapeById, findTableByShapeId, getShapeParagraphs, listSlides, parseXmlStrict,
  reorderSlidesInDeck, replacePptxImage, serializeXml, setSlideBackground, setSlideNotes,
  spliceDrawingParagraphText, unpackPptx, updatePptxTableCells, validateAndPackPptx,
} from '../src/host/pptx/pptx-ooxml.js'
import { projectPptx } from '../src/host/pptx/pptx-project.js'

const dec = new TextDecoder()
const enc = new TextEncoder()

// Minimal 1x1 PNG
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

describe('PPTX OOXML engine', () => {
  it('generates a valid 16:9 Chinese widescreen deck across all 4 themes and key layouts', async () => {
    for (const theme of ['business', 'dark', 'warm', 'minimal'] as const) {
      const bytes = createBlankPptx('2026 年度总结', theme)
      const parts = unpackPptx(bytes)
      const presXml = dec.decode(parts['ppt/presentation.xml']!)
      expect(presXml).toContain(`cx="${SLIDE_W}"`)
      expect(presXml).toContain(`cy="${SLIDE_H}"`)
      const slideXml = dec.decode(parts['ppt/slides/slide1.xml']!)
      expect(slideXml).toContain('<a:ea typeface="Microsoft YaHei"/>')
      expect(slideXml).toContain('2026 年度总结')
      const blocks = await projectPptx(bytes)
      expect(blocks[0]?.kind).toBe('slide')
    }

    const parts = unpackPptx(createBlankPptx('封面'))
    addSlideToDeck(parts, 'end', undefined, buildSlideXml({ layout: 'bullets', title: '核心要点', bullets: ['要点 A', '要点 B'] }, 'business'))
    addSlideToDeck(parts, 'end', undefined, buildSlideXml({ layout: 'twoColumn', title: '对比', leftTitle: '方案一', leftBullets: ['快'], rightTitle: '方案二', rightBullets: ['稳'] }, 'warm'))
    addSlideToDeck(parts, 'end', undefined, buildSlideXml({ layout: 'table', title: '数据表', headers: ['指标', '数值'], rows: [['收入', '100万'], ['利润', '30万']] }, 'minimal'))
    addSlideToDeck(parts, 'end', undefined, buildSlideXml({ layout: 'kpi', title: '关键指标', kpis: [{ value: '99.9%', label: '可用性', note: 'YoY +0.4%' }] }, 'dark'))
    const packed = validateAndPackPptx(parts)
    const slides = listSlides(unpackPptx(packed))
    expect(slides).toHaveLength(5)
    const blocks = await projectPptx(packed)
    const slideBlocks = blocks.filter(b => b.kind === 'slide')
    expect(slideBlocks).toHaveLength(5)
    expect(blocks.some(b => b.kind === 'table')).toBe(true)

    // Geometry, dark/light background, decorative shapes, cards, table box & paraMeta
    const coverSlide = slideBlocks[0]!
    expect(coverSlide.kind === 'slide' && coverSlide.ratio).toBeCloseTo(16 / 9, 2)
    expect(coverSlide.kind === 'slide' && coverSlide.bg).toBe('102A43')
    expect(coverSlide.kind === 'slide' && coverSlide.boxes?.some(bx => bx.blockIds.length === 0 && bx.fill)).toBe(true)

    const bulletsSlide = slideBlocks[1]!
    expect(bulletsSlide.kind === 'slide' && bulletsSlide.boxes?.some(bx => bx.paraMeta?.some(m => m.bullet === true))).toBe(true)

    const twoColSlide = slideBlocks[2]!
    expect(twoColSlide.kind === 'slide' && twoColSlide.boxes?.filter(bx => bx.rounded && bx.fill).length).toBeGreaterThanOrEqual(2)

    const tableBlock = blocks.find(b => b.kind === 'table')!
    const tableSlide = slideBlocks[3]!
    expect(tableSlide.kind === 'slide' && tableSlide.boxes?.some(bx => bx.blockIds.includes(tableBlock.id))).toBe(true)

    const kpiSlide = slideBlocks[4]!
    expect(kpiSlide.kind === 'slide' && kpiSlide.boxes?.some(bx => bx.paraMeta?.some(m => m.align === 'ctr' && (m.fontPt ?? 0) >= 30))).toBe(true)
  })

  it('splices DrawingML text across runs while preserving run formatting', () => {
    const parts = unpackPptx(createBlankPptx('测试'))
    const multiRunXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
             xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
        <p:cSld><p:spTree>
          <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
          <p:grpSpPr/>
          <p:sp>
            <p:nvSpPr><p:cNvPr id="2" name="Box"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
            <p:spPr/>
            <p:txBody><a:bodyPr/><a:lstStyle/>
              <a:p>
                <a:r><a:rPr lang="zh-CN" sz="1800"><a:solidFill><a:srgbClr val="111111"/></a:solidFill></a:rPr><a:t>前缀</a:t></a:r>
                <a:r><a:rPr lang="zh-CN" sz="2200" b="1"><a:solidFill><a:srgbClr val="D24726"/></a:solidFill></a:rPr><a:t>重点内容</a:t></a:r>
                <a:r><a:rPr lang="zh-CN" sz="1800"><a:solidFill><a:srgbClr val="111111"/></a:solidFill></a:rPr><a:t>后缀</a:t></a:r>
              </a:p>
            </p:txBody>
          </p:sp>
        </p:spTree></p:cSld>
      </p:sld>`
    parts['ppt/slides/slide1.xml'] = enc.encode(multiRunXml)
    const sDoc = parseXmlStrict(dec.decode(parts['ppt/slides/slide1.xml']!))
    const sp = findShapeById(sDoc, '2')!
    const p = getShapeParagraphs(sp)[0]!
    spliceDrawingParagraphText(sDoc, p, 2, 6, '重点内容', '关键目标')
    const outXml = serializeXml(sDoc)
    expect(outXml).toContain('前缀')
    expect(outXml).toContain('关键目标')
    expect(outXml).toContain('后缀')
    expect(outXml).toContain('val="D24726"')
    expect(outXml).toContain('b="1"')
    expect(() => spliceDrawingParagraphText(sDoc, p, 2, 6, '错配原文', 'X')).toThrow()
    const appended = drawingParagraphFlatText(p)
    spliceDrawingParagraphText(sDoc, p, appended.length, appended.length, '', '。')
    expect(drawingParagraphFlatText(p)).toBe(`${appended}。`)
  })

  it('preserves untouched charts, SmartArt, animations, and notes on round-trip', async () => {
    const parts = unpackPptx(createBlankPptx('复杂演示'))
    const complexXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
             xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
             xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
             xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram">
        <p:cSld><p:spTree>
          <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
          <p:grpSpPr/>
          <p:sp>
            <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
            <p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="zh-CN" sz="2800"/><a:t>原始标题</a:t></a:r></a:p></p:txBody>
          </p:sp>
          <p:graphicFrame>
            <p:nvGraphicFramePr><p:cNvPr id="3" name="Chart"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>
            <p:xfrm/><a:graphic><a:graphicData uri="chart"><c:chart r:id="rIdChart"/></a:graphicData></a:graphic>
          </p:graphicFrame>
          <p:graphicFrame>
            <p:nvGraphicFramePr><p:cNvPr id="4" name="SmartArt"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>
            <p:xfrm/><a:graphic><a:graphicData uri="dgm"><dgm:relIds/></a:graphicData></a:graphic>
          </p:graphicFrame>
        </p:spTree></p:cSld>
        <p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite"/></p:par></p:tnLst></p:timing>
      </p:sld>`
    const { partPath } = addSlideToDeck(parts, 'end', undefined, complexXml, { notes: '演讲者备注内容' })
    const sDoc = parseXmlStrict(dec.decode(parts[partPath]!))
    const p = getShapeParagraphs(findShapeById(sDoc, '2')!)[0]!
    spliceDrawingParagraphText(sDoc, p, 0, 4, '原始标题', '新版标题')
    parts[partPath] = enc.encode(serializeXml(sDoc))
    const packed = validateAndPackPptx(parts)
    const afterXml = dec.decode(unpackPptx(packed)[partPath]!)
    expect(afterXml).toContain('新版标题')
    expect(afterXml).toContain('<c:chart')
    expect(afterXml).toContain('<dgm:relIds')
    expect(afterXml).toContain('<p:timing>')

    const blocks = await projectPptx(packed)
    const opaqueKinds = blocks.filter(b => b.kind === 'opaque').map(b => b.kind === 'opaque' ? b.ooxmlKind : '')
    expect(opaqueKinds).toContain('chart')
    expect(opaqueKinds).toContain('smartart')
    const slide2 = blocks.find(b => b.kind === 'slide' && b.index === 2)
    expect(slide2 && slide2.kind === 'slide' && slide2.notes).toBe('演讲者备注内容')
  })

  it('supports add, duplicate, reorder, delete (with last-slide guard), notes, background, table & image edits', () => {
    const parts = unpackPptx(createBlankPptx('结构操作'))
    const s2 = addSlideToDeck(parts, 'end', undefined, buildSlideXml({
      layout: 'table', title: '表格页', headers: ['项', '值'], rows: [['A', '1'], ['B', '2']],
    }), { notes: '旧备注' })
    setSlideNotes(parts, s2.partPath, '新备注')
    const s2Doc = parseXmlStrict(dec.decode(parts[s2.partPath]!))
    setSlideBackground(s2Doc, 'FFFDF5')
    const tbl = findTableByShapeId(s2Doc, '4')!
    updatePptxTableCells(s2Doc, tbl, 'row', { rowIndex: 1 }, ['A+', '10'])
    applyStyleToPptxTableCells(s2Doc, tbl, 'row', { rowIndex: 1 }, { background: 'FFF2CC' })
    parts[s2.partPath] = enc.encode(serializeXml(s2Doc))

    duplicateSlideInDeck(parts, 1, 'after')
    expect(listSlides(parts)).toHaveLength(3)

    reorderSlidesInDeck(parts, { order: [3, 1, 2] })
    const reordered = listSlides(parts)
    expect(reordered[1]?.slideId).toBe('256')

    // Delete 2 slides -> 1 remains; deleting the last slide must throw
    deleteSlideFromDeck(parts, [0, 2])
    expect(listSlides(parts)).toHaveLength(1)
    expect(() => deleteSlideFromDeck(parts, [0])).toThrow(/最后一张/)

    // Image replacement keeps xfrm intact
    const picParts = unpackPptx(createBlankPptx('图片测试'))
    const picSlide = addSlideToDeck(picParts, 'end', undefined, buildSlideXml({
      layout: 'imageText', title: '图文页', bullets: ['说明'],
    }))
    const fakePicXml = dec.decode(picParts[picSlide.partPath]!).replace('</p:spTree>', `<p:pic><p:nvPicPr><p:cNvPr id="99" name="Pic" descr="old"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/></p:blipFill><p:spPr><a:xfrm><a:off x="123" y="456"/><a:ext cx="789" cy="321"/></a:xfrm></p:spPr></p:pic></p:spTree>`)
    picParts[picSlide.partPath] = enc.encode(fakePicXml)
    const picDoc = parseXmlStrict(fakePicXml)
    const picEl = picDoc.getElementsByTagName('p:pic')[0]!
    replacePptxImage(picParts, picSlide.partPath, picEl, new Uint8Array(TINY_PNG), 'image/png', 'new-alt')
    picParts[picSlide.partPath] = enc.encode(serializeXml(picDoc))
    const finalXml = dec.decode(picParts[picSlide.partPath]!)
    expect(finalXml).toContain('x="123" y="456"')
    expect(finalXml).toContain('descr="new-alt"')
    expect(() => validateAndPackPptx(picParts)).not.toThrow()
  })

  it('rejects non-ZIP, missing presentation.xml, XXE DOCTYPE, and dangling r:id', () => {
    expect(() => unpackPptx(new Uint8Array([1, 2, 3, 4]))).toThrow()
    const badZip = zipSync({ 'hello.txt': enc.encode('hi') })
    expect(() => unpackPptx(badZip)).toThrow(/必备部件/)
    expect(() => parseXmlStrict('<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><a/>')).toThrow(/DTD|ENTITY/)

    // > 20 MB rejected before unzip
    const huge = new Uint8Array(20 * 1024 * 1024 + 1)
    huge.set([0x50, 0x4b, 0x03, 0x04])
    expect(() => unpackPptx(huge)).toThrow(/超过 20 MB/)

    // High-compression-ratio zip bomb rejected
    const bomb = zipSync({ 'bomb.bin': new Uint8Array(2 * 1024 * 1024) }, { level: 9 })
    expect(() => unpackPptx(bomb)).toThrow(/压缩比异常/)

    const parts = unpackPptx(createBlankPptx('门禁'))
    const s1 = listSlides(parts)[0]!
    parts[s1.partPath] = enc.encode(dec.decode(parts[s1.partPath]!).replace('</p:spTree>', '<p:pic><p:nvPicPr><p:cNvPr id="7" name="Bad"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rIdMissing"/></p:blipFill><p:spPr/></p:pic></p:spTree>'))
    expect(() => validateAndPackPptx(parts)).toThrow(/悬空图片引用/)

    // Dangling internal r:link rejected
    const linkParts = unpackPptx(createBlankPptx('链接门禁'))
    const ls1 = listSlides(linkParts)[0]!
    linkParts[ls1.partPath] = enc.encode(dec.decode(linkParts[ls1.partPath]!).replace('</p:spTree>', '<p:pic><p:nvPicPr><p:cNvPr id="8" name="BadLink"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:link="rIdMissing"/></p:blipFill><p:spPr/></p:pic></p:spTree>'))
    expect(() => validateAndPackPptx(linkParts)).toThrow(/悬空链接图片引用/)

    // External r:link with TargetMode="External" allowed
    const extParts = unpackPptx(createBlankPptx('外链门禁'))
    const es1 = listSlides(extParts)[0]!
    extParts[es1.partPath] = enc.encode(dec.decode(extParts[es1.partPath]!).replace('</p:spTree>', '<p:pic><p:nvPicPr><p:cNvPr id="9" name="ExtLink"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:link="rIdExt"/></p:blipFill><p:spPr/></p:pic></p:spTree>'))
    const relsPath = 'ppt/slides/_rels/slide1.xml.rels'
    extParts[relsPath] = enc.encode(dec.decode(extParts[relsPath]!).replace('</Relationships>', '<Relationship Id="rIdExt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="https://example.com/demo.png" TargetMode="External"/></Relationships>'))
    expect(() => validateAndPackPptx(extParts)).not.toThrow()
  })
})
