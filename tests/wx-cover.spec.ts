import { describe, expect, it } from 'vitest'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  computeCoverCrops,
  generateArticleDigest,
  isStackedDualCover,
  renderArticleCoverSvg,
  WX_COVER_HEIGHT,
  WX_COVER_WIDTH,
  WX_DIGEST_API_MAX,
  WX_DIGEST_EDITOR_MAX,
} from '../src/shared/wx-cover.js'
import {
  computeCoverCropsFromBytes,
  generateArticleCoverPng,
  saveWxCoverAsset,
  stitchDualCoverPng,
} from '../src/host/tietu-render.js'
import { createWxAdapter } from '../src/modules/media/channels/wx/adapter.js'
import type { WxHttp } from '../src/modules/media/channels/wx/http.js'
import { newWork, withAccount, withArticleContent, withWxType, type Work } from '../src/shared/work.js'
import { loadSharp } from '../src/host/doc-assets.js'
import { studioRemote } from '../src/shell/remote.js'

describe('WeChat standalone cover generation, dual crops (横图 + 方图), and auto-digest', () => {
  it('registers every studioRemote descriptor with a unique id and method name', () => {
    const ids = studioRemote.descriptors.map(d => d.id)
    const methods = studioRemote.descriptors.map(d => d.method)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(methods).size).toBe(methods.length)
    expect(methods).toContain('generateWxCover')
  })

  it('computes exact 2.35:1 and 1:1 normalized crops for stacked 900x1283 composite covers and ordinary aspect ratios', () => {
    // 900x1283 stacked dual-composite cover (top 900x383 [2.35:1] + bottom 900x900 [1:1])
    const stacked = computeCoverCrops(WX_COVER_WIDTH, WX_COVER_HEIGHT)
    expect(stacked.picCrop235_1).toBe('0_0_1_0.298519')
    expect(stacked.picCrop1_1).toBe('0_0.298519_1_1')
    expect(isStackedDualCover({ ratio235: stacked.picCrop235_1, ratio11: stacked.picCrop1_1 })).toBe(true)

    // Single-ratio 1175x500 (exact 2.35:1) -> centered 1:1 crop
    const singleWide = computeCoverCrops(1175, 500)
    expect(singleWide.picCrop235_1).toBe('0_0_1_1')
    expect(singleWide.picCrop1_1).toBe('0.287234_0_0.712766_1')
    expect(isStackedDualCover({ ratio235: singleWide.picCrop235_1, ratio11: singleWide.picCrop1_1 })).toBe(false)

    // 1000x1000 square image -> 1:1 is full frame, 2.35:1 crops top & bottom centered
    const square = computeCoverCrops(1000, 1000)
    expect(square.picCrop1_1).toBe('0_0_1_1')
    const [x1, y1, x2, y2] = square.picCrop235_1.split('_').map(Number)
    expect(x1).toBe(0)
    expect(x2).toBe(1)
    expect(Math.abs((1 / (y2! - y1!)) - 2.35)).toBeLessThan(0.01)

    // 1600x900 (16:9) -> both crops stay strictly within [0, 1] and <=6 decimal places
    const hd = computeCoverCrops(1600, 900)
    for (const crop of [hd.picCrop235_1, hd.picCrop1_1]) {
      const parts = crop.split('_')
      expect(parts.length).toBe(4)
      for (const p of parts) {
        const decimals = p.includes('.') ? p.split('.')[1]!.length : 0
        expect(decimals).toBeLessThanOrEqual(6)
        expect(Number(p)).toBeGreaterThanOrEqual(0)
        expect(Number(p)).toBeLessThanOrEqual(1)
      }
    }
  })

  it('renders a stacked 900x1283 dual-composite PNG cover via sharp and stitches wide + square pairs', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-wx-cover-'))
    try {
      const svg = renderArticleCoverSvg({
        title: '在 DeepSeek 里丝滑写公众号文章',
        subtitle: '自动封面与摘要工作流',
        author: '矩阵效率志',
        templateId: 'editorial-sage',
      })
      expect(svg).toContain(`width="${WX_COVER_WIDTH}"`)
      expect(svg).toContain(`height="${WX_COVER_HEIGHT}"`)

      const generated = await generateArticleCoverPng(dir, 'w-cover-1', {
        title: '在 DeepSeek 里丝滑写公众号文章',
        subtitle: '自动封面与摘要工作流',
        templateId: 'tech-slate',
      })
      expect(generated.mime).toBe('image/png')
      expect(generated.bytes.length).toBeGreaterThan(2000)
      expect(generated.dataUrl.startsWith('data:image/png;base64,')).toBe(true)
      expect(generated.ratio235).toBe('0_0_1_0.298519')
      expect(generated.ratio11).toBe('0_0.298519_1_1')

      const sharp = await loadSharp()
      const meta = await sharp(Buffer.from(generated.bytes)).metadata()
      expect(meta.width).toBe(WX_COVER_WIDTH)
      expect(meta.height).toBe(WX_COVER_HEIGHT)

      const cropsFromBytes = await computeCoverCropsFromBytes(generated.bytes)
      expect(cropsFromBytes.ratio235).toBe('0_0_1_0.298519')
      expect(cropsFromBytes.ratio11).toBe('0_0.298519_1_1')

      const saved = await saveWxCoverAsset(dir, 'w-cover-1', 'custom.png', 'image/png', generated.bytes)
      expect(saved.ratio235).toBe('0_0_1_0.298519')
      expect(saved.ratio11).toBe('0_0.298519_1_1')

      // Stitch separate wide + square images into exact 900x1283 dual-composite cover
      const wideFile = join(dir, 'wide.png')
      const squareFile = join(dir, 'square.png')
      await sharp({ create: { width: 1175, height: 500, channels: 3, background: { r: 20, g: 50, b: 96 } } }).png().toFile(wideFile)
      await sharp({ create: { width: 800, height: 800, channels: 3, background: { r: 16, g: 82, b: 64 } } }).png().toFile(squareFile)
      const stitched = await stitchDualCoverPng(dir, 'w-cover-1', wideFile, squareFile)
      const stitchMeta = await sharp(Buffer.from(stitched.bytes)).metadata()
      expect(stitchMeta.width).toBe(900)
      expect(stitchMeta.height).toBe(1283)
      expect(stitched.ratio235).toBe('0_0_1_0.298519')
      expect(stitched.ratio11).toBe('0_0.298519_1_1')
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('auto-generates clean sentence-bounded digests <= 115 chars and supports editor cap up to 200 chars', () => {
    const html = `<p>这篇文章解决公众号创作者每次发稿都要手工找封面图、调横图与方图裁切比例、还要单独概括文章摘要的重复耗时问题。借助自动化流水线，写完正文即可一键生成封面与摘要并直推草稿箱。</p><p>第二段补充更多技术细节，包括微信草稿箱接口字段说明和本地缓存机制。</p>`
    const digest = generateArticleDigest('自动化发稿流水线', html)
    expect([...digest].length).toBeGreaterThan(40)
    expect([...digest].length).toBeLessThanOrEqual(WX_DIGEST_API_MAX)
    expect([...digest].length).toBeLessThanOrEqual(WX_DIGEST_EDITOR_MAX)
    expect(digest.endsWith('。')).toBe(true)
  })

  it('auto-generates standalone cover, fills pic_crop_235_1 + pic_crop_1_1 and digest on draft/add and draft/update', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-wx-push-'))
    try {
      const workMap = new Map<string, Work>()
      let art = withArticleContent(
        withAccount(withWxType(newWork('wx', 'w-auto-1', '自动化封面与摘要实测'), 'article'), 'acct-1'),
        {
          title: '自动化封面与摘要实测',
          articleThemeId: 'editorial-sage',
          articleHtml: '<p>本文演示如何在推送微信草稿箱时自动生成独立封面图、同步写入横图和方图坐标，并自动提炼文章摘要，彻底告别手工补图和补摘要的繁琐操作。</p>',
        },
      )
      workMap.set(art.id, art)

      const sentPayloads: Array<{ url: string; body: Record<string, unknown> }> = []
      const http: WxHttp = {
        get: async () => ({ status: 200, text: JSON.stringify({ access_token: 'tok-1', expires_in: 7200 }) }),
        postJson: async (url, body) => {
          const parsed = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
          sentPayloads.push({ url, body: parsed })
          if (url.includes('draft/add')) return { status: 200, text: JSON.stringify({ media_id: 'draft-media-1' }) }
          if (url.includes('draft/update')) return { status: 200, text: JSON.stringify({ errcode: 0, errmsg: 'ok' }) }
          if (url.includes('draft/get')) return { status: 200, text: JSON.stringify({ news_item: [{ content: art.articleHtml }] }) }
          return { status: 200, text: JSON.stringify({ errcode: 0 }) }
        },
        postForm: async () => ({ status: 200, text: JSON.stringify({ media_id: 'thumb-media-1', url: 'https://mmbiz.qpic.cn/cover.png' }) }),
      }

      const adapter = createWxAdapter({
        vault: {
          read: async () => ({ appId: 'wx1234567890abcdef', appSecret: 'secret1234567890abcdef' }),
          write: async () => {},
        },
        works: {
          read: async id => workMap.get(id),
          save: async w => { workMap.set(w.id, w); return w },
        },
        savedCover: async work => {
          const gen = await generateArticleCoverPng(dir, work.id, {
            title: work.title,
            templateId: work.articleThemeId ?? 'editorial-sage',
          })
          return {
            filename: gen.filename,
            mime: gen.mime,
            bytes: gen.bytes,
            assetPath: gen.assetPath,
            dataUrl: gen.dataUrl,
            ratio235: gen.ratio235,
            ratio11: gen.ratio11,
          }
        },
        http,
      })

      // 1st push -> draft/add: auto stacked 900x1283 cover + top 2.35:1 + bottom 1:1 + auto digest
      const first = await adapter.deliver(JSON.stringify({ workId: 'w-auto-1' }))
      expect(first.status).toBe('ready')
      expect(first.work?.receipt?.draftId).toBe('draft-media-1')
      expect(first.work?.coverCrop?.ratio235).toBe('0_0_1_0.298519')
      expect(first.work?.coverCrop?.ratio11).toBe('0_0.298519_1_1')
      expect(first.work?.articleDigest?.length).toBeGreaterThan(20)

      const addCall = sentPayloads.find(p => p.url.includes('draft/add'))!
      const addedArticle = (addCall.body.articles as Array<Record<string, unknown>>)[0]!
      expect(addedArticle.thumb_media_id).toBe('thumb-media-1')
      expect(addedArticle.pic_crop_235_1).toBe('0_0_1_0.298519')
      expect(addedArticle.pic_crop_1_1).toBe('0_0.298519_1_1')
      expect(typeof addedArticle.digest).toBe('string')
      expect([...(addedArticle.digest as string)].length).toBeGreaterThan(20)
      expect([...(addedArticle.digest as string)].length).toBeLessThanOrEqual(WX_DIGEST_API_MAX)

      // 2nd push with custom 180-char digest (<= 200) -> draft/update safely caps API digest to <= 120 while keeping full digest on work
      const longDigest = '这是一段由创作者亲自润色并微调的公众号文章摘要内容，用来验证在不超过两百字的前提下编辑和保存不会报错，同时在推送到微信官方草稿箱接口时能够自动精简到微信允许的一百二十字以内上限，确保每一次草稿同步都稳定成功且绝不触发微信接口字数超限拦截错误。'.slice(0, 180)
      const second = await adapter.deliver(JSON.stringify({
        workId: 'w-auto-1',
        updateExisting: true,
        digest: longDigest,
      }))
      expect(second.status).toBe('ready')
      const updateCall = sentPayloads.find(p => p.url.includes('draft/update'))!
      const updatedArticle = updateCall.body.articles as Record<string, unknown>
      expect(updatedArticle.pic_crop_235_1).toBe('0_0_1_0.298519')
      expect(updatedArticle.pic_crop_1_1).toBe('0_0.298519_1_1')
      expect([...(updatedArticle.digest as string)].length).toBeLessThanOrEqual(WX_DIGEST_API_MAX)
      expect(second.work?.articleDigest).toBe(longDigest)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
