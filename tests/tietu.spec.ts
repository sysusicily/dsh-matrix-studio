import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { afterEach, describe, expect, it } from 'vitest'
import {
  articleToTietuDraft,
  defaultTietuSpec,
  renderTietuCardSvg,
  sanitizeTietuPlainText,
  tietuToArticleHtml,
  validateTietu,
} from '../src/shared/tietu.js'
import {
  importTietuLocalImage,
  renderTemplateCardPng,
  resolveTietuUploadImages,
} from '../src/host/tietu-render.js'
import { createWxAdapter } from '../src/modules/media/channels/wx/adapter.js'
import type { WxHttp } from '../src/modules/media/channels/wx/http.js'
import { newWork, withAccount, withArticleContent, withFidelity, withTietu, withWxType, type Work } from '../src/shared/work.js'

const tempDirs: string[] = []
afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    await rm(dir, { recursive: true, force: true })
  }
})

describe('Tietu strict plain-text sanitizer & validation', () => {
  it('strips HTML tags and Markdown syntax while preserving plain text, newlines, Emoji, and #hashtags', () => {
    const raw = `## 标题\n\n<p>这是 **加粗重点** 和 [链接文字](https://example.com) 😣</p>\n> 引用内容\n- 列表项一\n\n#DeepSeek #矩阵工坊`
    const clean = sanitizeTietuPlainText(raw)
    expect(clean).not.toContain('##')
    expect(clean).not.toContain('**')
    expect(clean).not.toContain('<p>')
    expect(clean).not.toContain('https://example.com')
    expect(clean).toContain('加粗重点')
    expect(clean).toContain('链接文字')
    expect(clean).toContain('😣')
    expect(clean).toContain('#DeepSeek #矩阵工坊')
  })

  it('validates 20-char recommendation warning and 32-char hard limit', () => {
    const base = defaultTietuSpec('短标题测试')
    expect(validateTietu(base).ok).toBe(true)

    const warn = validateTietu({ ...base, shortTitle: '这是一个超过二十个字的微信公众号贴图标题测试' })
    expect(warn.ok).toBe(true)
    expect(warn.warnings).toContain('title-over-20')

    const blocked = validateTietu({ ...base, shortTitle: '这是一个明显超过三十二个字符上限的微信公众号贴图标题测试用来验证硬拦截' })
    expect(blocked.ok).toBe(false)
    expect(blocked.errors).toContain('title-over-32')
  })

  it('supports Article <-> Tietu cross-format conversion helpers', () => {
    const spec = articleToTietuDraft(
      '在 DeepSeek 里丝滑写文档',
      '<p>导语说明问题。</p><h2>01 核心能力</h2><p>支持局部修改。</p><h2>02 上手步骤</h2><p>两步安装。</p>',
      'dark',
    )
    expect(spec.cards.length).toBeGreaterThanOrEqual(3)
    expect(spec.skinId).toBe('dark')
    expect(spec.description).not.toContain('<p>')

    const html = tietuToArticleHtml('扩写文章', spec)
    expect(html).toContain('<h2>')
    expect(html).toContain('<p>')
  })
})

describe('Tietu HTML/SVG -> 1080x1440 PNG rendering & local image mixing', () => {
  it('renders a 1080x1440 PNG via sharp and mixes local uploaded images', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-tietu-'))
    tempDirs.push(dir)
    const spec = defaultTietuSpec('DeepSeek写文档：指哪改哪')
    const svg = renderTietuCardSvg(spec.cards[0]!, 'sage', 0, spec.cards.length)
    expect(svg).toContain('width="1080"')
    expect(svg).toContain('height="1440"')

    const rendered = await renderTemplateCardPng(dir, 'work-1', spec.cards[0]!, 'sage', 0, spec.cards.length)
    const meta = await sharp(Buffer.from(rendered.bytes)).metadata()
    expect(meta.format).toBe('png')
    expect(meta.width).toBe(1080)
    expect(meta.height).toBe(1440)

    const localPng = await sharp({ create: { width: 100, height: 100, channels: 3, background: '#11654f' } }).png().toBuffer()
    const imported = await importTietuLocalImage(dir, 'work-1', 'shot.png', 'image/png', new Uint8Array(localPng))
    expect(imported.assetPath).toContain('upload-shot')
  })
})

describe('WeChat draft/add -> draft/update in-place sync, newspic & sha256 image cache', () => {
  it('pushes newspic via draft/add then updates via draft/update reusing cached media_id for unchanged cards', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-wx-newspic-'))
    tempDirs.push(dir)

    let work: Work = withAccount(withWxType(newWork('wx', 'tietu-work-1', '贴图测试'), 'tietu'), 'acct-1')
    work = withTietu(work, {
      ...defaultTietuSpec('DeepSeek写文档超省心'),
      description: '**加粗测试** 纯文本描述 #DeepSeek',
    })

    const calls: Array<{ url: string; body?: unknown }> = []
    let uploadCounter = 0
    const http: WxHttp = {
      async get(url) {
        calls.push({ url })
        if (url.includes('/cgi-bin/token')) {
          return { status: 200, text: JSON.stringify({ access_token: 'tok-1', expires_in: 7200 }) }
        }
        return { status: 200, text: '{}' }
      },
      async postJson(url, body) {
        calls.push({ url, body })
        if (url.includes('/cgi-bin/draft/add')) {
          return { status: 200, text: JSON.stringify({ media_id: 'draft-np-1' }) }
        }
        if (url.includes('/cgi-bin/draft/update')) {
          return { status: 200, text: JSON.stringify({ errcode: 0, errmsg: 'ok' }) }
        }
        return { status: 200, text: '{}' }
      },
      async postForm(url) {
        uploadCounter += 1
        calls.push({ url })
        return { status: 200, text: JSON.stringify({ media_id: `img-media-${uploadCounter}`, url: `https://mmbiz.qpic.cn/${uploadCounter}` }) }
      },
    }

    const adapter = createWxAdapter({
      http,
      vault: {
        async read() { return { appId: 'wx1234567890abcdef', appSecret: 'secret1234567890abcdef' } },
        async write() { /* noop */ },
      },
      works: {
        async read() { return work },
        async save(next) { work = next; return next },
      },
      tietuImages: async (w) => {
        const items = await resolveTietuUploadImages(dir, w)
        return items.map(i => ({ cardId: i.cardId, ...i.asset }))
      },
    })

    // 1st push -> draft/add uploads all 3 cards and sanitizes description to plain text
    const first = await adapter.deliver(JSON.stringify({ workId: work.id }))
    expect(first.status).toBe('ready')
    expect(work.receipt?.draftId).toBe('draft-np-1')
    expect(uploadCounter).toBe(3)
    const addCall = calls.find(c => c.url.includes('/cgi-bin/draft/add'))
    const addArticle = (addCall?.body as { articles: Array<Record<string, unknown>> }).articles[0]!
    expect(addArticle.article_type).toBe('newspic')
    expect(addArticle.content).toBe('加粗测试 纯文本描述 #DeepSeek')
    expect(addArticle.content).not.toContain('**')

    // Edit ONLY card 2, push again -> draft/update uploads ONLY the 1 modified card (reusing 2 cached!)
    const updatedCards = work.tietu!.cards.map((c, idx) =>
      idx === 1 ? { ...c, payload: { ...c.payload!, heading: '更新后的第二张卡片标题' } } : c,
    )
    work = withTietu(work, { ...work.tietu!, cards: updatedCards })
    const second = await adapter.deliver(JSON.stringify({ workId: work.id, updateExisting: true }))
    expect(second.status).toBe('ready')
    expect(uploadCounter).toBe(4) // 3 initial + 1 modified card only!
    const updateCall = calls.find(c => c.url.includes('/cgi-bin/draft/update'))
    expect(updateCall).toBeTruthy()
    expect((updateCall?.body as { media_id: string }).media_id).toBe('draft-np-1')
  }, 15_000)

  it('reports draft-missing when remote draft was deleted on draft/update and allows forceNew fallback', async () => {
    let work: Work = withArticleContent(
      withAccount(withWxType(newWork('wx', 'art-1', '测试文章'), 'article'), 'acct-1'),
      { title: '测试文章', articleHtml: '<p>正文内容段落，长度合适。</p>', articleThemeId: 'editorial-sage' },
    )
    work = withFidelity(work, 'deleted-draft-id', 'match')
    work = { ...work, dirtySinceSync: true }

    const http: WxHttp = {
      async get(url) {
        if (url.includes('/cgi-bin/token')) {
          return { status: 200, text: JSON.stringify({ access_token: 'tok-1', expires_in: 7200 }) }
        }
        return { status: 200, text: '{}' }
      },
      async postJson(url) {
        if (url.includes('/cgi-bin/draft/update')) {
          return { status: 200, text: JSON.stringify({ errcode: 40007, errmsg: 'invalid media_id' }) }
        }
        if (url.includes('/cgi-bin/draft/add')) {
          return { status: 200, text: JSON.stringify({ media_id: 'recreated-draft-id' }) }
        }
        if (url.includes('/cgi-bin/draft/get')) {
          return { status: 200, text: JSON.stringify({ news_item: [{ content: work.articleHtml }] }) }
        }
        return { status: 200, text: '{}' }
      },
      async postForm() {
        return { status: 200, text: JSON.stringify({ media_id: 'cover-media-1' }) }
      },
    }

    const coverBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 1]).toString('base64')
    const adapter = createWxAdapter({
      http,
      vault: {
        async read() { return { appId: 'wx1234567890abcdef', appSecret: 'secret1234567890abcdef' } },
        async write() { /* noop */ },
      },
      works: {
        async read() { return work },
        async save(next) { work = next; return next },
      },
    })

    const missing = await adapter.deliver(JSON.stringify({
      workId: work.id,
      updateExisting: true,
      cover: { filename: 'cover.png', mime: 'image/png', base64: coverBytes },
    }))
    expect(missing.status).toBe('denied')
    expect(missing.reason).toBe('draft-missing')

    const recreated = await adapter.deliver(JSON.stringify({
      workId: work.id,
      forceNew: true,
      cover: { filename: 'cover.png', mime: 'image/png', base64: coverBytes },
    }))
    expect(recreated.status).toBe('ready')
    expect(work.receipt?.draftId).toBe('recreated-draft-id')
  })

  it('uploads inline data:image <img> inside V2 articleHtml, rewrites to mmbiz URL, and caches sha256 across draft/update', async () => {
    const inlinePng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4]).toString('base64')
    const coverPng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 9, 8, 7, 6]).toString('base64')
    const inlineSrc = `data:image/png;base64,${inlinePng}`
    let work: Work = withArticleContent(
      withAccount(withWxType(newWork('wx', 'art-img-1', '图文插图文章'), 'article'), 'acct-1'),
      {
        title: '图文插图文章',
        articleHtml: `<p>正文段落一。</p><img src="${inlineSrc}" alt="示例图"><p>正文段落二。</p>`,
        articleThemeId: 'editorial-sage',
      },
    )

    let uploadCalls = 0
    let lastSentContent = ''
    const http: WxHttp = {
      async get(url) {
        if (url.includes('/cgi-bin/token')) {
          return { status: 200, text: JSON.stringify({ access_token: 'tok-img', expires_in: 7200 }) }
        }
        return { status: 200, text: '{}' }
      },
      async postJson(url, body) {
        if (url.includes('/cgi-bin/draft/add')) {
          lastSentContent = (body as { articles: Array<{ content: string }> }).articles[0]!.content
          return { status: 200, text: JSON.stringify({ media_id: 'draft-img-1' }) }
        }
        if (url.includes('/cgi-bin/draft/update')) {
          lastSentContent = (body as { articles: { content: string } }).articles.content
          return { status: 200, text: JSON.stringify({ errcode: 0, errmsg: 'ok' }) }
        }
        if (url.includes('/cgi-bin/draft/get')) {
          return { status: 200, text: JSON.stringify({ news_item: [{ content: lastSentContent }] }) }
        }
        return { status: 200, text: '{}' }
      },
      async postForm() {
        uploadCalls += 1
        return {
          status: 200,
          text: JSON.stringify({
            media_id: `m-${uploadCalls}`,
            url: `https://mmbiz.qpic.cn/mmbiz_png/uploaded_${uploadCalls}/0`,
          }),
        }
      },
    }

    const adapter = createWxAdapter({
      http,
      vault: {
        async read() { return { appId: 'wx1234567890abcdef', appSecret: 'secret1234567890abcdef' } },
        async write() { /* noop */ },
      },
      works: {
        async read() { return work },
        async save(next) { work = next; return next },
      },
    })

    // First push: uploads cover + 1 inline image = 2 uploads
    const r1 = await adapter.deliver(JSON.stringify({
      workId: work.id,
      cover: { filename: 'cover.png', mime: 'image/png', base64: coverPng },
    }))
    expect(r1.status).toBe('ready')
    expect(uploadCalls).toBe(2)
    expect(lastSentContent).toContain('https://mmbiz.qpic.cn/mmbiz_png/uploaded_2/0')
    expect(lastSentContent).not.toContain('data:image/png')

    // Second push (draft/update) with same cover & inline image: 0 additional uploads!
    work = withArticleContent(work, {
      articleHtml: `<p>改了一句文字。</p><img src="${inlineSrc}" alt="示例图">`,
    })
    const r2 = await adapter.deliver(JSON.stringify({
      workId: work.id,
      updateExisting: true,
      cover: { filename: 'cover.png', mime: 'image/png', base64: coverPng },
    }))
    expect(r2.status).toBe('ready')
    expect(uploadCalls).toBe(2)
    expect(lastSentContent).toContain('https://mmbiz.qpic.cn/mmbiz_png/uploaded_2/0')
  })
})
