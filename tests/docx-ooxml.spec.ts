import { describe, expect, it } from 'vitest'
import { zipSync } from 'fflate'
import { createBlankDocx, W_NS } from '../src/host/docx/docx-template.js'
import {
  DocxError, ensureParaIds, findParagraphById, getBody, paragraphFlatText, parseXmlStrict,
  serializeXml, spliceParagraphText, unpackDocx, validateAndPackDocx,
} from '../src/host/docx/docx-ooxml.js'
import { projectDocx } from '../src/host/docx/docx-project.js'

const enc = new TextEncoder()
const dec = new TextDecoder()

describe('pure Node.js surgical OOXML engine', () => {
  it('creates a valid blank Chinese .docx template with w:eastAsia and A4 page size', async () => {
    const bytes = createBlankDocx('欢迎使用矩阵工坊')
    const parts = unpackDocx(bytes)
    expect(parts['[Content_Types].xml']).toBeDefined()
    expect(parts['word/styles.xml']).toBeDefined()
    expect(dec.decode(parts['word/styles.xml'])).toContain('w:eastAsia="Microsoft YaHei"')
    expect(dec.decode(parts['word/document.xml'])).toContain('w:w="11906"')

    const blocks = await projectDocx(bytes)
    expect(blocks).toHaveLength(1)
    expect(blocks[0]?.kind).toBe('paragraph')
    expect(blocks[0]?.kind === 'paragraph' ? blocks[0].leaf.runs[0] : null).toEqual({
      text: '欢迎使用矩阵工坊',
      marks: [],
    })
  })

  it('splices text across formatted runs while preserving boundary and untouched <w:rPr>', () => {
    const bytes = createBlankDocx()
    const parts = unpackDocx(bytes)
    parts['word/document.xml'] = enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="${W_NS}" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml">
  <w:body>
    <w:p w14:paraId="11223344">
      <w:pPr><w:jc w:val="center"/></w:pPr>
      <w:r><w:t>普通文字</w:t></w:r>
      <w:r><w:rPr><w:b/><w:color w:val="FF0000"/></w:rPr><w:t>重点加粗</w:t></w:r>
      <w:r><w:t>结尾内容</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`)
    const xmlDoc = parseXmlStrict(dec.decode(parts['word/document.xml']), 'word/document.xml')
    const para = findParagraphById(xmlDoc, '11223344')!
    expect(paragraphFlatText(para)).toBe('普通文字重点加粗结尾内容')

    // Replace "加粗结" spanning run 2 (bold+red) and run 3 (plain)
    spliceParagraphText(xmlDoc, para, 6, 9, '加粗结', '强化收')
    expect(paragraphFlatText(para)).toBe('普通文字重点强化收尾内容')

    const serialized = serializeXml(xmlDoc)
    expect(serialized).toContain('w:val="center"')
    expect(serialized).toContain('w:val="FF0000"')
    expect(serialized).toContain('强化收')
    expect(serialized).toContain('尾内容')

    // Mismatched quote throws stale without mutating
    expect(() => spliceParagraphText(xmlDoc, para, 0, 2, '错误', 'x')).toThrow(DocxError)
  })

  it('preserves untouched headers, footers, charts, math, and comments across round-trip edits', async () => {
    const bytes = createBlankDocx()
    const parts = unpackDocx(bytes)
    const headerXml = enc.encode(`<?xml version="1.0" encoding="UTF-8"?><w:hdr xmlns:w="${W_NS}"><w:p><w:r><w:t>机密页眉</w:t></w:r></w:p></w:hdr>`)
    const commentXml = enc.encode(`<?xml version="1.0" encoding="UTF-8"?><w:comments xmlns:w="${W_NS}"><w:comment w:id="1"><w:p><w:r><w:t>审阅意见</w:t></w:r></w:p></w:comment></w:comments>`)
    parts['word/header1.xml'] = headerXml
    parts['word/comments.xml'] = commentXml
    parts['word/document.xml'] = enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="${W_NS}" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
  xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p w14:paraId="AAAA0001"><w:r><w:t>第一段原文</w:t></w:r></w:p>
    <w:p w14:paraId="AAAA0002"><w:r><w:drawing><c:chart/></w:drawing></w:r></w:p>
    <w:p w14:paraId="AAAA0003"><m:oMath><m:r><m:t>E=mc^2</m:t></m:r></m:oMath></w:p>
  </w:body>
</w:document>`)
    const packed = validateAndPackDocx(parts)
    const blocks = await projectDocx(packed)
    expect(blocks.map(b => b.kind)).toEqual(['paragraph', 'opaque', 'opaque'])
    expect(blocks[1]?.kind === 'opaque' && blocks[1].ooxmlKind).toBe('chart')
    expect(blocks[2]?.kind === 'opaque' && blocks[2].ooxmlKind).toBe('math')

    // Edit only paragraph 1
    const parts2 = unpackDocx(packed)
    const xml2 = parseXmlStrict(dec.decode(parts2['word/document.xml']), 'word/document.xml')
    spliceParagraphText(xml2, findParagraphById(xml2, 'AAAA0001')!, 3, 5, '原文', '新文')
    parts2['word/document.xml'] = enc.encode(serializeXml(xml2))
    const repacked = validateAndPackDocx(parts2)

    const outParts = unpackDocx(repacked)
    const outXml = parseXmlStrict(dec.decode(outParts['word/document.xml']), 'word/document.xml')
    expect(dec.decode(outParts['word/header1.xml'])).toContain('机密页眉')
    expect(dec.decode(outParts['word/comments.xml'])).toContain('审阅意见')
    expect(paragraphFlatText(findParagraphById(outXml, 'AAAA0001')!)).toBe('第一段新文')
    expect(dec.decode(outParts['word/document.xml'])).toContain('c:chart')
    expect(dec.decode(outParts['word/document.xml'])).toContain('E=mc^2')
  })

  it('rejects non-zip, missing required parts, XXE, dangling media rels, and zip bombs', () => {
    expect(() => unpackDocx(enc.encode('not a zip file'))).toThrow(DocxError)

    const missingDoc = zipSync({ '[Content_Types].xml': enc.encode('<Types/>') })
    expect(() => unpackDocx(missingDoc)).toThrow(DocxError)

    const xxeParts = unpackDocx(createBlankDocx())
    xxeParts['word/document.xml'] = enc.encode('<!DOCTYPE foo [<!ENTITY xxe "bad">]><w:document/>')
    expect(() => validateAndPackDocx(xxeParts)).toThrow(DocxError)

    const dangling = unpackDocx(createBlankDocx())
    dangling['word/_rels/document.xml.rels'] = enc.encode(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/missing.png"/>
</Relationships>`)
    expect(() => validateAndPackDocx(dangling)).toThrow(DocxError)

    // Zip bomb (> 100:1 ratio)
    const zeros = new Uint8Array(2 * 1024 * 1024)
    const bomb = zipSync({
      '[Content_Types].xml': enc.encode('<Types/>'),
      '_rels/.rels': enc.encode('<Relationships/>'),
      'word/document.xml': zeros,
    }, { level: 9 })
    expect(() => unpackDocx(bomb)).toThrow(DocxError)
  })

  it('assigns unique w14:paraId to imported paragraphs lacking one', () => {
    const parts = unpackDocx(createBlankDocx())
    parts['word/document.xml'] = enc.encode(`<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="${W_NS}"><w:body><w:p><w:r><w:t>A</w:t></w:r></w:p><w:p><w:r><w:t>B</w:t></w:r></w:p></w:body></w:document>`)
    const xmlDoc = parseXmlStrict(dec.decode(parts['word/document.xml']), 'word/document.xml')
    const used = ensureParaIds(xmlDoc)
    expect(used.size).toBe(2)
    expect(getBody(xmlDoc)).toBeTruthy()
  })
})
