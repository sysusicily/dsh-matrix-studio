import { describe, expect, it } from 'vitest'
import { budgetMaterials, estimatePromptChars } from '../src/shared/material.ts'

function material(id: string, markdown: string, outline: string[] = []): {
  id: string
  title: string
  markdown: string
  outline: string[]
  kind: 'local-doc'
} {
  return { id, title: `材料 ${id}`, markdown, outline, kind: 'local-doc' }
}

describe('budgetMaterials', () => {
  it('keeps every material whole when it fits', () => {
    const out = budgetMaterials([material('a', '一二三'), material('b', '四五六')], 100)
    expect(out.excerpts.map(item => item.text)).toEqual(['一二三', '四五六'])
    expect(out.trimmed).toEqual([])
    expect(out.usedChars).toBe(6)
  })

  it('keeps the newest material first', () => {
    const out = budgetMaterials([material('new', '新'), material('old', '旧')], 100)
    expect(out.excerpts.map(item => item.id)).toEqual(['new', 'old'])
  })

  it('trims the material that does not fit and says so', () => {
    const out = budgetMaterials([material('big', '甲'.repeat(50)), material('small', '乙')], 30)
    expect(out.trimmed).toContain('big')
    expect(out.excerpts[0]?.partial).toBe(true)
    expect(out.excerpts[0]?.text.length).toBeLessThanOrEqual(30)
  })

  it('keeps a later small material whole when it still fits', () => {
    const out = budgetMaterials([material('big', '甲'.repeat(50)), material('small', '乙')], 60)
    expect(out.trimmed).toEqual([])
    expect(out.excerpts[1]).toEqual({ id: 'small', title: '材料 small', text: '乙', partial: false })
  })

  it('trims later materials once the budget is spent', () => {
    const out = budgetMaterials([material('big', '甲'.repeat(50)), material('small', '乙')], 40)
    expect(out.trimmed).toEqual(['big', 'small'])
    expect(out.excerpts[1]?.text).toBe('')
  })

  it('gives the outline before the body when trimming', () => {
    const out = budgetMaterials([material('a', '正文'.repeat(500), ['# 一', '## 二'])], 40)
    expect(out.excerpts[0]?.text).toContain('# 一')
    expect(out.excerpts[0]?.partial).toBe(true)
  })

  it('marks a material with no room left as an empty excerpt rather than dropping it', () => {
    const out = budgetMaterials([material('a', '甲'.repeat(20)), material('b', '乙'.repeat(20))], 20)
    expect(out.excerpts).toHaveLength(2)
    expect(out.excerpts[1]?.text).toBe('')
    expect(out.trimmed).toContain('b')
  })

  it('never reports a used size above the budget', () => {
    const out = budgetMaterials([material('a', '甲'.repeat(100))], 40)
    expect(out.usedChars).toBeLessThanOrEqual(40)
  })

  it('handles an empty list', () => {
    expect(budgetMaterials([], 100)).toEqual({ excerpts: [], usedChars: 0, trimmed: [] })
  })
})

describe('estimatePromptChars', () => {
  it('counts reader-visible characters', () => {
    expect(estimatePromptChars([{ id: 'a', title: 't', text: '一二', partial: false }])).toBe(2)
    expect(estimatePromptChars([{ id: 'a', title: 't', text: '😀😀', partial: false }])).toBe(2)
  })

  it('is zero for nothing', () => {
    expect(estimatePromptChars([])).toBe(0)
  })
})
