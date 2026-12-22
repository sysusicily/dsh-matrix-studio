// Rebuild the read-only Word/PPT golden files under tests/fixtures/office/.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createBlankDocx, W_NS } from '../lib/host/docx/docx-template.js'
import { unpackDocx, validateAndPackDocx } from '../lib/host/docx/docx-ooxml.js'
import { addSlideToDeck, setSlideNotes, unpackPptx, validateAndPackPptx } from '../lib/host/pptx/pptx-ooxml.js'
import { buildSlideXml, createBlankPptx } from '../lib/host/pptx/pptx-template.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'tests/fixtures/office')
const enc = new TextEncoder()

function complexDocx() {
  const parts = unpackDocx(createBlankDocx())
  parts['word/header1.xml'] = enc.encode(
    `<?xml version="1.0" encoding="UTF-8"?><w:hdr xmlns:w="${W_NS}"><w:p w14:paraId="A1B2C3D4" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"><w:r><w:t>机密页眉</w:t></w:r></w:p></w:hdr>`,
  )
  parts['word/footer1.xml'] = enc.encode(
    `<?xml version="1.0" encoding="UTF-8"?><w:ftr xmlns:w="${W_NS}"><w:p w14:paraId="A1B2C3D5" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"><w:r><w:t>内部页脚</w:t></w:r></w:p></w:ftr>`,
  )
  parts['word/comments.xml'] = enc.encode(
    `<?xml version="1.0" encoding="UTF-8"?><w:comments xmlns:w="${W_NS}"><w:comment w:id="1"><w:p w14:paraId="A1B2C3D6" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"><w:r><w:t>审阅意见</w:t></w:r></w:p></w:comment></w:comments>`,
  )
  parts['word/document.xml'] = enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="${W_NS}" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
  xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p w14:paraId="AAAA0001"><w:r><w:t>第一段原文</w:t></w:r></w:p>
    <w:p w14:paraId="AAAA0002"><w:r><w:drawing><c:chart/></w:drawing></w:r></w:p>
    <w:p w14:paraId="AAAA0003"><m:oMath><m:r><m:t>E=mc^2</m:t></m:r></m:oMath></w:p>
    <w:p w14:paraId="AAAA0004"><w:r><w:t>第三段保持不动</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`)
  return validateAndPackDocx(parts)
}

function multiSlidePptx() {
  const parts = unpackPptx(createBlankPptx('金样封面'))
  setSlideNotes(parts, 'ppt/slides/slide1.xml', '封面备注保持不动')
  addSlideToDeck(parts, 'end', undefined, buildSlideXml({
    layout: 'bullets', title: '核心要点', bullets: ['要点 A', '要点 B'],
  }, 'business'), { notes: '第二页备注不得改写' })
  addSlideToDeck(parts, 'end', undefined, buildSlideXml({
    layout: 'table', title: '数据表', headers: ['指标', '数值'], rows: [['收入', '100万'], ['利润', '30万']],
  }, 'business'), { notes: '第三页备注不得改写' })
  return validateAndPackPptx(parts)
}

await mkdir(outDir, { recursive: true })
await writeFile(join(outDir, 'complex.docx'), complexDocx())
await writeFile(join(outDir, 'multi-slide.pptx'), multiSlidePptx())
console.log('wrote tests/fixtures/office/complex.docx and multi-slide.pptx')
