import { describe, expect, it } from 'vitest'
import {
  ARTICLE_TEMPLATE_IDS,
  ARTICLE_TEMPLATES,
  extractDigestFromHtml,
  sanitizeWechatHtml,
} from '../src/shared/article.js'
import {
  applyObjectiveReplacements,
  scanWxCompliance,
} from '../src/shared/wx-compliance.js'

describe('WeChat HTML compatibility & 4 mobile reading templates', () => {
  it('defines all 4 mobile reading templates with absolute inline styles', () => {
    expect(ARTICLE_TEMPLATE_IDS).toEqual([
      'editorial-sage',
      'warm-paper',
      'minimalist-ink',
      'tech-slate',
    ])
    for (const id of ARTICLE_TEMPLATE_IDS) {
      const tpl = ARTICLE_TEMPLATES[id]
      expect(tpl.theme.body).toContain('font-size:')
      expect(tpl.theme.body).toContain('line-height:')
      expect(tpl.theme.body).not.toContain('var(--')
    }
  })

  it('strips style/script/iframe/class/id/var(--)/position:fixed and outputs WeChat-compatible inline HTML', () => {
    const dirty = `
      <style>.x { color: red; }</style>
      <script>alert(1)</script>
      <iframe src="https://evil.example"></iframe>
      <h1 class="hero" id="top">主标题</h1>
      <p class="lead" style="position:fixed;color:var(--ink);">正文<strong>重点</strong></p>
      <blockquote>引用金句</blockquote>
      <a href="javascript:alert(1)">坏链</a>
      <a href="https://example.com">正常外链</a>
    `
    const clean = sanitizeWechatHtml(dirty, 'warm-paper')
    expect(clean).not.toContain('<style')
    expect(clean).not.toContain('<script')
    expect(clean).not.toContain('<iframe')
    expect(clean).not.toContain('class=')
    expect(clean).not.toContain('id=')
    expect(clean).not.toContain('var(--')
    expect(clean).not.toContain('position:fixed')
    expect(clean).not.toContain('javascript:')
    // h1 normalized to h2 with warm-paper accent
    expect(clean).toContain('<h2 style=')
    expect(clean).toContain('#7C4D25')
    expect(clean).toContain('https://example.com')
    expect(clean).toContain('坏链')
  })

  it('extracts digest from opening paragraph when explicit digest is absent', () => {
    const html = '<p>这是开篇导语内容，专门解决写作排版效率低的问题。</p><p>第二段内容。</p>'
    expect(extractDigestFromHtml(html)).toContain('这是开篇导语内容')
  })
})

describe('WeChat editorial & Advertising Law compliance engine', () => {
  it('detects Advertising Law extreme words and avoids neutral ordinal/technical false positives', () => {
    const html = '<p>第一步打开最新版本工具，它不是全网第一，但绝不能写成最好用或100%稳赚，也不要写国家级唯一首选。</p>'
    const report = scanWxCompliance({ mode: 'article', html })
    expect(report.ok).toBe(false)
    const words = report.issues.map(i => i.word).filter(Boolean)
    expect(words).toContain('全网第一')
    expect(words).toContain('最好用')
    expect(words).toContain('100%')
    expect(words).toContain('稳赚')
    expect(words).toContain('国家级')
    expect(words).toContain('唯一')
    expect(words).toContain('首选')
    // Neutral technical contexts must not trigger false positives
    expect(words).not.toContain('第一')
    expect(words).not.toContain('最新')
  })

  it('replaces extreme words objectively while keeping HTML markup intact', () => {
    const html = '<p style="color:#2C3E38;">这是<strong>最好用</strong>且<strong>100%</strong>值得尝试的方案。</p>'
    const before = scanWxCompliance({ mode: 'article', html })
    expect(before.errorCount).toBeGreaterThan(0)
    const fixed = applyObjectiveReplacements(html, before.issues)
    expect(fixed).toContain('<p style="color:#2C3E38;">')
    expect(fixed).toContain('<strong>实测非常顺手</strong>')
    expect(fixed).toContain('<strong>完整覆盖</strong>')
    const after = scanWxCompliance({ mode: 'article', html: fixed })
    expect(after.errorCount).toBe(0)
  })

  it('checks opening lead 80-150 chars and custom account forbidden words', () => {
    const lead = '这篇文章将系统拆解如何通过自动化人机协作工作台，把公众号长文与竖版贴图从选题、大纲、排版、合规检查到一键同步微信草稿箱全流程串联起来，帮你把每篇内容从起草到发布耗时压缩一半以上，告别反复手动调格式。'
    const html = `<p>${lead}</p><h2>小节</h2><p>包含内部代号ProjectX的段落。</p>`
    const report = scanWxCompliance({
      mode: 'article',
      html,
      customForbiddenWords: ['ProjectX'],
    })
    expect(report.leadOk).toBe(true)
    expect(report.issues.some(i => i.category === 'custom-forbidden' && i.word === 'ProjectX')).toBe(true)
  })
})
