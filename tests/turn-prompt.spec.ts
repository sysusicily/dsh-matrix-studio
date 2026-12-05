import { describe, expect, it } from 'vitest'
import { turnPrompt } from '../src/shell/brief.tsx'
import { newWork, withBrief } from '../src/shared/work.ts'

const at = '2026-12-04T15:02:11.000Z'

function brief() {
  return withBrief(newWork('wx', 'w1', ''), { topic: '春季上新', requirements: '别堆形容词' }, at).brief
}

describe('turnPrompt', () => {
  it('puts the brief first, then materials, then the instruction', () => {
    const text = turnPrompt({
      brief: brief(),
      materials: [
        { id: 'm1', title: '说明.docx', text: '肩线低了八毫米。', partial: false },
        { id: 'm2', title: '清单', text: '陈列要点。', partial: false },
      ],
      instruction: '第三段再短些',
    })
    expect(text.indexOf('【选题】')).toBeLessThan(text.indexOf('【素材 1/2'))
    expect(text.indexOf('【素材 1/2')).toBeLessThan(text.indexOf('【素材 2/2'))
    expect(text.indexOf('【素材 2/2')).toBeLessThan(text.indexOf('【这一轮】'))
    expect(text).toContain('【素材 1/2 · 说明.docx（全文）】')
    expect(text).toContain('肩线低了八毫米。')
  })

  it('labels a trimmed material as an excerpt', () => {
    const text = turnPrompt({
      brief: brief(),
      materials: [{ id: 'm1', title: '长文', text: '# 目录', partial: true }],
    })
    expect(text).toContain('（节选）')
    expect(text).not.toContain('（全文）')
  })

  it('says a material was dropped for budget rather than sending nothing', () => {
    const text = turnPrompt({
      brief: brief(),
      materials: [{ id: 'm1', title: '超长文档', text: '', partial: true }],
    })
    expect(text).toContain('超出预算，未发送')
  })

  it('works without materials', () => {
    const text = turnPrompt({ brief: brief(), instruction: '改短' })
    expect(text).not.toContain('【素材')
    expect(text).toContain('【这一轮】')
  })

  it('works without a brief', () => {
    const text = turnPrompt({
      brief: undefined,
      materials: [{ id: 'm1', title: '说明', text: '正文', partial: false }],
      instruction: '写一篇',
    })
    expect(text.startsWith('【素材 1/1')).toBe(true)
  })

  it('returns an empty string when there is nothing to send', () => {
    expect(turnPrompt({ brief: undefined })).toBe('')
  })

  it('does not send an empty instruction section', () => {
    expect(turnPrompt({ brief: brief(), instruction: '   ' })).not.toContain('【这一轮】')
  })

  it('numbers materials against the total', () => {
    const text = turnPrompt({
      brief: undefined,
      materials: [
        { id: 'a', title: '一', text: 'x', partial: false },
        { id: 'b', title: '二', text: 'y', partial: false },
        { id: 'c', title: '三', text: 'z', partial: false },
      ],
    })
    expect(text).toContain('【素材 1/3')
    expect(text).toContain('【素材 3/3')
  })
})
