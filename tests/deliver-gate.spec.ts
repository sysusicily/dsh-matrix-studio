import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createWxAdapter, type WxVault } from '../src/modules/media/channels/wx/adapter.ts'
import type { WxHttp } from '../src/modules/media/channels/wx/http.ts'
import { createBlock, newWork, type Work } from '../src/shared/work.ts'
import { serializeArticle } from '../src/shared/article.ts'
import { articleFields, unresolvedImages, withImageUrls } from '../src/modules/media/channels/wx/draft.ts'

const TOKEN = 'token-1'
const directories: string[] = []

async function tempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-gate-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

function scriptedHttp(handler: (url: string, method: string, body?: string) => unknown): WxHttp & { urls: string[]; bodies: Array<{ url: string; body: unknown }> } {
  const urls: string[] = []
  const bodies: Array<{ url: string; body: unknown }> = []
  let lastDraft: unknown
  const answer = (url: string, method: string, body?: string) => {
    try {
      return handler(url, method, body)
    } catch (error) {
      if (!url.includes('draft/get')) throw error
      const content = (lastDraft as { articles?: Array<{ content?: string }> } | undefined)?.articles?.[0]?.content ?? ''
      return { news_item: [{ content }] }
    }
  }
  return {
    urls,
    bodies,
    async get(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(answer(url, 'GET')) }
    },
    async postJson(url, body) {
      urls.push(url)
      bodies.push({ url, body })
      if (url.includes('draft/add')) lastDraft = body
      return { status: 200, text: JSON.stringify(answer(url, 'POST', JSON.stringify(body))) }
    },
    async postForm(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(handler(url, 'FORM')) }
    },
  }
}

const vault: WxVault = {
  read: async () => ({ appId: 'wx1234abcd', appSecret: 'secret-value' }),
  write: async () => undefined,
}

const cover = { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from('tiny').toString('base64') }

function readyWork(blocks: Work['blocks'] = [
  createBlock('title', 'title', '标题'),
  createBlock('p1', 'paragraph', '正文。'),
]): Work {
  const work = newWork('wx', 'w1', '标题')
  work.status = '待确认'
  work.blocks = blocks
  return work
}

function storeFor(work: Work): { read: () => Promise<Work>; save: (next: Work) => Promise<Work> } {
  let current = work
  return {
    read: async () => current,
    save: async next => { current = next; return next },
  }
}

describe('draft body comes from the serializer', () => {
  it('keeps headings, quotes, lists, and paragraphs', () => {
    const work = readyWork([
      createBlock('title', 'title', '标题'),
      createBlock('h', 'heading', '一、肩线'),
      createBlock('q', 'quote', '原话'),
      createBlock('l', 'list', '- 一'),
      createBlock('p', 'paragraph', '正文'),
    ])
    const fields = articleFields(work)
    expect(fields?.content).toContain('<h2')
    expect(fields?.content).toContain('<blockquote')
    expect(fields?.content).toContain('一')
    expect(fields?.content).toContain('正文')
  })

  it('never emits a style element or a class attribute', () => {
    const fields = articleFields(readyWork())
    expect(fields?.content).not.toContain('<style')
    expect(fields?.content).not.toContain('class=')
  })

  it('returns undefined when there is no body at all', () => {
    expect(articleFields(readyWork([createBlock('title', 'title', '只有标题')]))).toBeUndefined()
  })

  it('reports a title that had to be truncated', () => {
    const fields = articleFields(readyWork([
      createBlock('title', 'title', '甲'.repeat(80)),
      createBlock('p', 'paragraph', '正文'),
    ]))
    expect(fields?.warnings).toContain('title-too-long')
  })

  it('produces the same body the preview would show', () => {
    const work = readyWork()
    const fields = articleFields(work)
    const preview = serializeArticle({ blocks: work.blocks })
    expect(fields?.content).toBe(preview.html)
    expect(fields?.digest).toBe(preview.digest)
  })
})

describe('inline images', () => {
  it('names the blocks with no uploaded URL yet', () => {
    const blocks = [createBlock('i1', 'image', '图一'), createBlock('i2', 'image', '图二')]
    expect(unresolvedImages(blocks, new Map([['i1', 'https://x/1.png']])).map(block => block.id)).toEqual(['i2'])
  })

  it('copies blocks rather than mutating the input', () => {
    const blocks = [createBlock('i1', 'image', '图一')]
    const next = withImageUrls(blocks, new Map())
    expect(next).not.toBe(blocks)
    expect(next[0]).not.toBe(blocks[0])
  })
})

describe('delivery gate', () => {
  it('refuses a write whose confirmed version is no longer on disk', async () => {
    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const work = readyWork()
    const adapter = createWxAdapter({
      http,
      vault,
      works: storeFor(work),
      currentVersion: async () => 4,
    })
    const outcome = await adapter.deliver(JSON.stringify({
      workId: 'w1', cover, confirmedVersion: 3,
    }))
    expect(outcome.reason).toBe('stale-version')
    expect(http.urls).toHaveLength(0)
  })

  it('accepts a write when the confirmed version matches', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      throw new Error(`unexpected ${url}`)
    })
    const work = readyWork()
    const adapter = createWxAdapter({ http, vault, works: storeFor(work), currentVersion: async () => 3 })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover, confirmedVersion: 3 }))
    expect(outcome.work?.status).toBe('已交付')
  })

  it('treats a missing confirmed version as no gate', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      throw new Error(`unexpected ${url}`)
    })
    const adapter = createWxAdapter({ http, vault, works: storeFor(readyWork()) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('已交付')
  })

  it('refuses an author longer than the official limit', async () => {
    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const adapter = createWxAdapter({ http, vault, works: storeFor(readyWork()) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover, author: '名'.repeat(17) }))
    expect(outcome.reason).toBe('author-long')
    expect(http.urls).toHaveLength(0)
  })

  it('sends the gate values instead of the stored defaults', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      throw new Error(`unexpected ${url}`)
    })
    const adapter = createWxAdapter({ http, vault, works: storeFor(readyWork()) })
    const outcome = await adapter.deliver(JSON.stringify({
      workId: 'w1',
      cover,
      author: '水槽',
      digest: '这一版写给老客',
      openComment: false,
    }))
    expect(outcome.work?.status).toBe('已交付')
    const body = http.bodies.find(item => item.url.includes('draft/add'))?.body ?? {}
    const article = (body as { articles?: Array<Record<string, unknown>> }).articles?.[0]
    expect(article?.author).toBe('水槽')
    expect(article?.digest).toBe('这一版写给老客')
    expect(article?.need_open_comment).toBe(0)
  })

  it('refuses a work with an unaccepted patch', async () => {    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const adapter = createWxAdapter({ http, vault, works: storeFor(readyWork()) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover, pending: true }))
    expect(outcome.reason).toBe('pending')
    expect(http.urls).toHaveLength(0)
  })

  it('refuses a delivered work without calling the API', async () => {
    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const work = readyWork()
    work.status = '已交付'
    const adapter = createWxAdapter({ http, vault, works: storeFor(work) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.status).toBe('stopped')
    expect(http.urls).toHaveLength(0)
  })

  it('refuses a work that is awaiting review', async () => {
    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const work = readyWork()
    work.status = '待复核'
    const adapter = createWxAdapter({ http, vault, works: storeFor(work) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.reason).toBe('pending')
    expect(http.urls).toHaveLength(0)
  })

  it('still accepts a 创作中 work that has a body', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      throw new Error(`unexpected ${url}`)
    })
    const work = readyWork()
    work.status = '创作中'
    const adapter = createWxAdapter({ http, vault, works: storeFor(work) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('已交付')
  })

  it('refuses when the cover is missing', async () => {
    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const adapter = createWxAdapter({ http, vault, works: storeFor(readyWork()) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1' }))
    expect(outcome.reason).toBe('cover')
  })

  it('refuses when the body is empty', async () => {
    const http = scriptedHttp(() => { throw new Error('no request expected') })
    const work = readyWork([createBlock('title', 'title', '标题')])
    const adapter = createWxAdapter({ http, vault, works: storeFor(work) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.reason).toBe('empty')
  })

  it('refuses a title over the official limit', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      throw new Error('draft must not be sent')
    })
    const work = readyWork([
      createBlock('title', 'title', '甲'.repeat(80)),
      createBlock('p', 'paragraph', '正文'),
    ])
    const adapter = createWxAdapter({ http, vault, works: storeFor(work) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.reason).toBe('title-long')
  })

  it('uploads an inline image and puts its hosted URL in the body', async () => {
    let body = ''
    const http = scriptedHttp((url, method, sent) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'IMG1' }
      if (url.includes('get_material')) return { url: 'https://mmbiz.qpic.cn/a.png' }
      if (url.includes('draft/add')) { body = sent ?? ''; return { media_id: 'DRAFT1' } }
      throw new Error(`unexpected ${url}`)
    })
    const work = readyWork([
      createBlock('title', 'title', '标题'),
      createBlock('i1', 'image', '陈列图'),
      createBlock('p', 'paragraph', '正文'),
    ])
    const adapter = createWxAdapter({
      http,
      vault,
      works: storeFor(work),
      inlineImages: async () => [{ blockId: 'i1', filename: 'a.png', mime: 'image/png', bytes: new Uint8Array([1]) }],
    })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('已交付')
    expect(body).toContain('https://mmbiz.qpic.cn/a.png')
  })

  it('refuses the whole write when an inline image cannot be resolved', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      throw new Error('draft must not be sent')
    })
    const work = readyWork([
      createBlock('title', 'title', '标题'),
      createBlock('i1', 'image', '图一'),
      createBlock('p', 'paragraph', '正文'),
    ])
    const adapter = createWxAdapter({
      http,
      vault,
      works: storeFor(work),
      inlineImages: async () => [],
    })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.reason).toBe('image')
    // The work is returned unchanged so the page can refresh it; nothing was written.
    expect(outcome.work?.status).toBe('待确认')
  })

  it('does not call a mass-send endpoint', async () => {
    const http = scriptedHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      throw new Error(`unexpected ${url}`)
    })
    const adapter = createWxAdapter({ http, vault, works: storeFor(readyWork()) })
    await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(http.urls.some(url => url.includes('message/mass'))).toBe(false)
  })
})
