import { describe, expect, it } from 'vitest'
import { briefPrompt, BRIEF_DEFAULTS } from '../src/shell/brief.tsx'
import { newWork, withBrief } from '../src/shared/work.ts'

const at = '2026-12-04T15:02:11.000Z'

describe('briefPrompt', () => {
  it('returns the instruction alone when there is no brief', () => {
    expect(briefPrompt(undefined, { instruction: '写一段' })).toBe('写一段')
  })

  it('returns an empty string when there is neither a brief nor an instruction', () => {
    expect(briefPrompt(undefined)).toBe('')
  })

  it('fills blank optional fields with the documented defaults', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '春季上新' }, at)
    const text = briefPrompt(work.brief)
    expect(text).toContain('【选题】')
    expect(text).toContain('主题：春季上新')
    expect(text).toContain(`要求：${BRIEF_DEFAULTS.requirements}`)
    expect(text).toContain(`受众：${BRIEF_DEFAULTS.audience}`)
    expect(text).toContain(`语气：${BRIEF_DEFAULTS.tone}`)
    expect(text).toContain(`篇幅：${BRIEF_DEFAULTS.length}`)
  })

  it('keeps the user values instead of the defaults', () => {
    const work = withBrief(newWork('wx', 'w1', ''), {
      topic: '主题',
      requirements: '别用形容词',
      audience: '老客',
      tone: '直接犀利',
      length: '800–1000 字',
    }, at)
    const text = briefPrompt(work.brief)
    expect(text).toContain('要求：别用形容词')
    expect(text).toContain('受众：老客')
    expect(text).not.toContain(BRIEF_DEFAULTS.requirements)
  })

  it('puts the brief before this round instruction', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '主题' }, at)
    const text = briefPrompt(work.brief, { instruction: '第三段再短些' })
    expect(text.indexOf('【选题】')).toBeLessThan(text.indexOf('【这一轮】'))
    expect(text.endsWith('第三段再短些')).toBe(true)
  })

  it('does not append an empty instruction section', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '主题' }, at)
    expect(briefPrompt(work.brief, { instruction: '   ' })).not.toContain('【这一轮】')
  })

  it('writes the defaults but never mutates the stored brief', () => {
    const work = withBrief(newWork('wx', 'w1', ''), { topic: '主题' }, at)
    briefPrompt(work.brief)
    expect(work.brief).toEqual({ topic: '主题', updatedAt: at })
  })
})
