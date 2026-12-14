import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { accountDirectoryFor } from '../src/host/wx-directory.ts'
import { styleCertificateFile, worksDirectory } from '../src/host/profile.ts'
import { readStyleCertificate, writeStyleCertificate } from '../src/host/style-certificates.ts'
import { PROBE_TITLE, runStyleProbe } from '../src/host/style-probe.ts'
import { listWorks, readWork, saveWork, WorkStore } from '../src/host/store.ts'
import { createWxAdapter, type WxVault } from '../src/modules/media/channels/wx/adapter.ts'
import { articleFields } from '../src/modules/media/channels/wx/draft.ts'
import type { WxHttp } from '../src/modules/media/channels/wx/http.ts'
import { DEFAULT_ARTICLE_THEME, serializeArticle } from '../src/shared/article.ts'
import { blocksToMarkdown, markdownToBlocks } from '../src/shared/markdown-blocks.ts'
import { acceptPatch } from '../src/shared/patch.ts'
import { themeForCertificate, type StyleCertificate } from '../src/shared/style-certificate.ts'
import { compareHtml, STYLE_PROPERTIES } from '../src/shared/style-fingerprint.ts'
import {
  createBlock,
  createPatch,
  newWork,
  parseWork,
  withFidelity,
  type Work,
} from '../src/shared/work.ts'

const directories: string[] = []
afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

async function tempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-style-'))
  directories.push(dir)
  return dir
}

const vault: WxVault = {
  read: async () => ({ appId: 'wx1234567890abcd', appSecret: '0123456789abcdef0123456789abcdef' }),
  write: async () => undefined,
}

const cover = { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from('tiny').toString('base64') }

function readyWork(): Work {
  const work = newWork('wx', 'w1', '标题')
  work.status = '待确认'
  work.blocks = [
    createBlock('title', 'title', '标题'),
    createBlock('p1', 'paragraph', '正文。'),
  ]
  return work
}

function storeFor(work: Work): { read: () => Promise<Work>; save: (next: Work) => Promise<Work>; current: () => Work } {
  let current = work
  return {
    read: async () => current,
    save: async next => { current = next; return next },
    current: () => current,
  }
}

function recordingHttp(reply: (url: string, method: string, body?: unknown) => unknown): WxHttp & { urls: string[] } {
  const urls: string[] = []
  return {
    urls,
    async get(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(reply(url, 'GET')) }
    },
    async postJson(url, body) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(reply(url, 'POST', body)) }
    },
    async postForm(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(reply(url, 'FORM')) }
    },
  }
}

describe('inline marks', () => {
  it('splits bold and a link out of the paragraph text', () => {
    const blocks = markdownToBlocks('这是**重点**，见 [原文](https://example.com/a)')
    const paragraph = blocks.find(block => block.kind === 'paragraph')
    expect(paragraph?.kind).toBe('paragraph')
    expect(paragraph?.text).toBe('这是重点，见 原文')
    expect(paragraph?.runs).toEqual([
      { kind: 'text', text: '这是' },
      { kind: 'strong', text: '重点' },
      { kind: 'text', text: '，见 ' },
      { kind: 'link', text: '原文', href: 'https://example.com/a' },
    ])
    const written = blocksToMarkdown(paragraph === undefined ? [] : [paragraph])
    expect(written).toContain('**重点**')
    expect(written).toContain('[原文](https://example.com/a)')
  })

  it('keeps an unsafe address as text and does not make a link', () => {
    const blocks = markdownToBlocks('[点我](javascript:alert(1))')
    const block = blocks[0]
    expect(block?.runs).toBeUndefined()
    expect(block?.text).toContain('点我')
    expect(block?.text).not.toContain('](')
  })

  it('omits the marks field on a plain paragraph', () => {
    const blocks = markdownToBlocks('只有一段普通文字。')
    expect(blocks[0]?.runs).toBeUndefined()
    expect(blocks[0]?.text).toBe('只有一段普通文字。')
  })

  it('reads a stored paragraph whose marks match the text', () => {
    const work = newWork('wx', 'marked', '标题')
    work.blocks = [{
      id: 'p',
      kind: 'paragraph',
      revision: 1,
      text: '这是重点',
      runs: [
        { kind: 'text', text: '这是' },
        { kind: 'strong', text: '重点' },
      ],
    }]
    const raw = JSON.parse(JSON.stringify(work)) as unknown
    expect(parseWork(raw).blocks[0]?.runs).toEqual(work.blocks[0]?.runs)
    expect(JSON.stringify(raw)).toBe(JSON.stringify(work))
    const xhs = newWork('xhs', 'x', '标题')
    xhs.blocks = [{ id: 'p', kind: 'paragraph', revision: 1, text: '重点', runs: [{ kind: 'strong', text: '重点' }] }]
    expect(() => parseWork(JSON.parse(JSON.stringify(xhs)) as unknown)).toThrow('invalid runs')
  })

  it('reads an old work and rejects a title that carries marks', () => {
    const old = newWork('wx', 'old', '旧')
    old.blocks = [createBlock('p', 'paragraph', '正文')]
    const raw = JSON.parse(JSON.stringify(old)) as unknown
    const parsed = parseWork(raw)
    expect(parsed.blocks[0]?.runs).toBeUndefined()
    expect(JSON.stringify(raw)).toBe(JSON.stringify(old))
    const titled = newWork('wx', 'titled', '标题')
    titled.blocks = [{ id: 't', kind: 'title', revision: 1, text: '标题', runs: [{ kind: 'strong', text: '标题' }] }]
    expect(() => parseWork(JSON.parse(JSON.stringify(titled)) as unknown)).toThrow('invalid runs')
  })

  it('rejects a stored link that is not http', () => {
    const work = newWork('wx', 'bad-link', '标题')
    work.blocks = [{
      id: 'p',
      kind: 'paragraph',
      revision: 1,
      text: '点我',
      runs: [{ kind: 'link', text: '点我', href: 'javascript:alert(1)' }],
    }]
    expect(() => parseWork(JSON.parse(JSON.stringify(work)) as unknown)).toThrow('invalid runs')
  })

  it('leaves the other work readable when one file has illegal marks', async () => {
    const profile = await tempDir()
    const dir = worksDirectory(profile)
    await mkdir(dir, { recursive: true })
    const good = newWork('wx', 'good', '好')
    const bad = newWork('wx', 'bad', '坏')
    bad.blocks = [{ id: 't', kind: 'title', revision: 1, text: '标题', runs: [{ kind: 'strong', text: '标题' }] }]
    await writeFile(join(dir, 'good.json'), `${JSON.stringify(good)}\n`)
    await writeFile(join(dir, 'bad.json'), `${JSON.stringify(bad)}\n`)
    const listed = await listWorks(dir)
    expect(listed.works.map(work => work.id)).toEqual(['good'])
    expect(listed.errors.map(error => error.id)).toEqual(['bad'])
  })

  it('reparses marks on accept and leaves an unaccepted patch untouched', () => {
    const work = newWork('wx', 'w', '标题')
    work.blocks = [createBlock('p', 'paragraph', '原文')]
    const patch = createPatch('p', 1, '这是**重点**')
    const saved = parseWork(JSON.parse(JSON.stringify(work)) as unknown)
    expect(saved.blocks[0]).toMatchObject({ text: '原文', revision: 1 })
    expect(saved.blocks[0]?.runs).toBeUndefined()
    const accepted = acceptPatch(work, patch)
    expect(accepted.status).toBe('accepted')
    if (accepted.status !== 'accepted') return
    expect(accepted.work.blocks[0]).toMatchObject({
      text: '这是重点',
      revision: 2,
      runs: [
        { kind: 'text', text: '这是' },
        { kind: 'strong', text: '重点' },
      ],
    })
    expect(work.blocks[0]?.revision).toBe(1)
  })

  it('keeps an old receipt that has only a draft id', () => {
    const work = newWork('wx', 'old', '旧')
    work.status = '已交付'
    work.receipt = { draftId: 'DRAFT1' }
    const raw = JSON.parse(JSON.stringify(work)) as unknown
    expect(parseWork(raw).receipt).toEqual({ draftId: 'DRAFT1' })
    expect(JSON.stringify(raw)).toBe(JSON.stringify(work))
  })
})

describe('serializer and fingerprint', () => {
  it('writes strong without stars and stays inside the style table', () => {
    const blocks = markdownToBlocks('## 小标题\n\n这是**重点**，见 [原文](https://example.com/a)')
    const article = serializeArticle({ blocks })
    expect(article.html).toContain('<strong>重点</strong>')
    expect(article.html).toContain('<a href="https://example.com/a">原文</a>')
    expect(article.html).not.toContain('**')
    expect(article.html).not.toContain('[原文]')
    expect(article.title).not.toContain('<')
    expect(article.digest).not.toContain('<')
    for (const declared of article.html.matchAll(/style="([^"]*)"/g)) {
      for (const property of declared[1]?.match(/[\w-]+(?=:)/g) ?? []) {
        expect(STYLE_PROPERTIES.has(property), property).toBe(true)
      }
    }
    expect(article.html).not.toContain('<style')
    expect(article.html).not.toContain('class=')
  })

  it('treats a rewritten image host as the same and a dropped colour as a loss', () => {
    const sent = '<p style="font-size:17px;color:#333;">正文</p><img src="https://mmbiz.qpic.cn/a.png" style="max-width:100%;">'
    const rewritten = '<p style="color:#333;font-size:17px;">正文</p><img data-src="https://mmbiz.qpic.cn/b.png" src="https://mmbiz.qpic.cn/b.png" style="max-width:100%;">'
    expect(compareHtml(sent, rewritten).match).toBe(true)
    const stripped = '<p style="font-size:17px;">正文</p><img src="https://mmbiz.qpic.cn/a.png" style="max-width:100%;">'
    const diff = compareHtml(sent, stripped)
    expect(diff.match).toBe(false)
    expect(diff.codes).toContain('missing-style')
  })

  it('drops a colour the certificate says this account loses, including links', () => {
    const certificate: StyleCertificate = {
      accountId: 'acct',
      probedAt: new Date().toISOString(),
      linksKept: false,
      kept: [
        { tag: 'p', property: 'font-size' },
        { tag: 'p', property: 'line-height' },
        { tag: 'p', property: 'margin' },
      ],
      stripped: [{ tag: 'p', property: 'color' }],
    }
    const applied = themeForCertificate(DEFAULT_ARTICLE_THEME, certificate)
    expect(applied.verified).toBe(true)
    expect(applied.linksKept).toBe(false)
    expect(applied.theme.body).not.toContain('color')
    const blocks = markdownToBlocks('这是**重点**，见 [原文](https://example.com/a)。')
    const preview = serializeArticle({ blocks, theme: applied.theme, linksKept: applied.linksKept })
    const work = newWork('wx', 'w', '标题')
    work.blocks = blocks
    const written = articleFields(work, undefined, { theme: applied.theme, linksKept: applied.linksKept })
    expect(written?.content).toBe(preview.html)
    expect(written?.content).not.toContain('color:')
    expect(written?.content).not.toContain('<a ')
    expect(written?.content).toContain('原文')
  })
})

describe('draft read-back', () => {
  it('marks a matching read-back as delivered', async () => {
    let posted = ''
    const http = recordingHttp((url, method, body) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN' }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) {
        posted = (body as { articles?: Array<{ content?: string }> }).articles?.[0]?.content ?? ''
        return { media_id: 'DRAFT1' }
      }
      if (url.includes('draft/get')) return { news_item: [{ content: posted }] }
      throw new Error(url)
    })
    const store = storeFor(readyWork())
    const adapter = createWxAdapter({ http, vault, works: store })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('已交付')
    expect(outcome.work?.receipt).toEqual({ draftId: 'DRAFT1', fidelity: 'match' })
    expect(http.urls.filter(url => url.includes('draft/add'))).toHaveLength(1)
  })

  it('keeps the draft id and waits when the read-back request fails', async () => {
    const http = recordingHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN' }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      if (url.includes('draft/get')) throw new Error('down')
      throw new Error(url)
    })
    const store = storeFor(readyWork())
    const adapter = createWxAdapter({ http, vault, works: store })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('待复核')
    expect(outcome.work?.receipt).toMatchObject({ draftId: 'DRAFT1', fidelity: 'unread' })
  })

  it('records the difference and does not write a second draft', async () => {
    const http = recordingHttp((url, method) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN' }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('draft/add')) return { media_id: 'DRAFT1' }
      if (url.includes('draft/get')) return { news_item: [{ content: '<p>被改过</p>' }] }
      throw new Error(url)
    })
    const store = storeFor(readyWork())
    const adapter = createWxAdapter({ http, vault, works: store })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('已交付')
    expect(outcome.work?.receipt?.fidelity).toBe('mismatch')
    expect(outcome.work?.receipt?.differences?.length).toBeGreaterThan(0)
    expect(http.urls.filter(url => url.includes('draft/add'))).toHaveLength(1)
    expect(http.urls.some(url => url.includes('draft/delete') || url.includes('message/mass'))).toBe(false)
  })

  it('checks an unread draft that contains an image without writing it again', async () => {
    let posted = ''
    let failRead = true
    const http = recordingHttp((url, method, body) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN' }
      if (url.includes('add_material') && method === 'FORM') return { media_id: 'IMG1' }
      if (url.includes('get_material')) return { url: 'https://mmbiz.qpic.cn/a.png' }
      if (url.includes('draft/add')) {
        posted = (body as { articles?: Array<{ content?: string }> }).articles?.[0]?.content ?? ''
        return { media_id: 'DRAFT1' }
      }
      if (url.includes('draft/get')) {
        if (failRead) {
          failRead = false
          throw new Error('down')
        }
        return { news_item: [{ content: posted }] }
      }
      throw new Error(url)
    })
    const work = readyWork()
    work.blocks = [
      createBlock('title', 'title', '标题'),
      createBlock('i1', 'image', '陈列图'),
      createBlock('p1', 'paragraph', '正文。'),
    ]
    const store = storeFor(work)
    const adapter = createWxAdapter({
      http,
      vault,
      works: store,
      inlineImages: async () => [{ blockId: 'i1', filename: 'a.png', mime: 'image/png', bytes: new Uint8Array([1]) }],
    })
    const unread = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(unread.work?.status).toBe('待复核')
    expect(unread.work?.blocks.find(block => block.id === 'i1')?.ref).toBe('https://mmbiz.qpic.cn/a.png')
    const again = await adapter.deliver(JSON.stringify({ workId: 'w1', recheck: true }))
    expect(again.work?.status).toBe('已交付')
    expect(again.work?.receipt?.fidelity).toBe('match')
    expect(http.urls.filter(url => url.includes('draft/add'))).toHaveLength(1)
    expect(http.urls.filter(url => url.includes('draft/get'))).toHaveLength(2)
  })

  it('checks an unread draft again with draft/get only', async () => {
    const work = withFidelity(readyWork(), 'DRAFT9', 'unread')
    const sent = articleFields(work)?.content ?? ''
    const http = recordingHttp((url) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN' }
      if (url.includes('draft/get')) return { news_item: [{ content: sent }] }
      throw new Error(url)
    })
    const adapter = createWxAdapter({ http, vault, works: storeFor(work) })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', recheck: true }))
    expect(outcome.work?.status).toBe('已交付')
    expect(outcome.work?.receipt?.fidelity).toBe('match')
    expect(http.urls.some(url => url.includes('draft/add'))).toBe(false)
    expect(http.urls.some(url => url.includes('draft/get'))).toBe(true)
    expect(http.urls.some(url => url.includes('add_material'))).toBe(false)
  })

  it('leaves the status unchanged when the draft id never arrives', async () => {
    const http = recordingHttp((url) => {
      if (url.includes('/cgi-bin/token')) throw new Error('down')
      throw new Error(url)
    })
    const store = storeFor(readyWork())
    const adapter = createWxAdapter({ http, vault, works: store })
    const outcome = await adapter.deliver(JSON.stringify({ workId: 'w1', cover }))
    expect(outcome.work?.status).toBe('待确认')
    expect(outcome.work?.receipt).toBeUndefined()
    expect(store.current().status).toBe('待确认')
    expect(http.urls.some(url => url.includes('draft/add'))).toBe(false)
  })

  it('does not call mass send or draft delete from the channel source', async () => {
    const root = join(import.meta.dirname, '../src/modules/media/channels/wx')
    const names = (await readdir(root)).filter(name => name.endsWith('.ts'))
    const extra = [
      join(import.meta.dirname, '../src/host/style-probe.ts'),
      join(import.meta.dirname, '../src/host/remote.ts'),
    ]
    const files = [...names.map(name => join(root, name)), ...extra]
    for (const file of files) {
      const text = await readFile(file, 'utf8')
      expect(text, file).not.toContain('message/mass')
      expect(text, file).not.toContain('freepublish')
      expect(text, file).not.toContain('sendall')
      expect(text, file).not.toContain('draft/delete')
    }
  })
})

describe('style probe', () => {
  function probeHttp(): WxHttp & { urls: string[]; adds: number } {
    let posted = ''
    const urls: string[] = []
    let adds = 0
    return {
      urls,
      get adds() { return adds },
      async get(url) {
        urls.push(url)
        if (!url.startsWith('https://api.weixin.qq.com/')) throw new Error(`left the api: ${url}`)
        if (url.includes('/cgi-bin/token')) return { status: 200, text: JSON.stringify({ access_token: 'TOKEN' }) }
        throw new Error(url)
      },
      async postJson(url, body) {
        urls.push(url)
        if (!url.startsWith('https://api.weixin.qq.com/')) throw new Error(`left the api: ${url}`)
        if (url.includes('get_material')) return { status: 200, text: JSON.stringify({ url: 'https://mmbiz.qpic.cn/probe.png' }) }
        if (url.includes('draft/add')) {
          adds += 1
          posted = (body as { articles?: Array<{ content?: string; title?: string }> }).articles?.[0]?.content ?? ''
          const title = (body as { articles?: Array<{ title?: string }> }).articles?.[0]?.title
          if (title !== PROBE_TITLE) throw new Error(`unexpected title ${title}`)
          return { status: 200, text: JSON.stringify({ media_id: `PROBE${adds}` }) }
        }
        if (url.includes('draft/get')) return { status: 200, text: JSON.stringify({ news_item: [{ content: posted }] }) }
        throw new Error(url)
      },
      async postForm(url) {
        urls.push(url)
        if (!url.startsWith('https://api.weixin.qq.com/')) throw new Error(`left the api: ${url}`)
        return { status: 200, text: JSON.stringify({ media_id: 'MID' }) }
      },
    }
  }

  it('writes a certificate from the fake API and does not open a work', async () => {
    const http = probeHttp()
    const profile = await tempDir()
    const result = await runStyleProbe(
      http,
      { appId: 'wx1234567890abcd', appSecret: '0123456789abcdef0123456789abcdef' },
      'acct',
      () => '2026-12-05T00:00:00.000Z',
    )
    expect(result.ok).toBe(true)
    expect(result.certificate?.accountId).toBe('acct')
    await writeStyleCertificate(profile, result.certificate!)
    const raw = await readFile(styleCertificateFile(profile), 'utf8')
    expect(raw).not.toContain('0123456789abcdef0123456789abcdef')
    expect(raw).not.toContain('这是重点')
    expect(await readStyleCertificate(profile, 'acct')).toMatchObject({ accountId: 'acct', linksKept: true })
    expect((await listWorks(worksDirectory(profile))).works).toEqual([])
    expect(http.urls.some(url => url.includes('draft/delete'))).toBe(false)
    await runStyleProbe(
      http,
      { appId: 'wx1234567890abcd', appSecret: '0123456789abcdef0123456789abcdef' },
      'acct',
      () => '2026-12-05T01:00:00.000Z',
    )
    expect(http.adds).toBe(2)
    expect(http.urls.some(url => url.includes('draft/delete'))).toBe(false)
  })

  it('does not write a draft when the secret is saved', async () => {
    const http = recordingHttp((url) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN' }
      if (url.includes('draft/count')) return { total_count: 0 }
      if (url.includes('draft/add')) throw new Error('draft written while saving')
      throw new Error(url)
    })
    const profile = await tempDir()
    const store = new WorkStore(worksDirectory(profile))
    const worksDir = store.worksDir
    if (worksDir === undefined) throw new Error('missing works directory')
    const adapter = createWxAdapter({
      http,
      accounts: accountDirectoryFor(profile, worksDir),
      works: {
        read: id => readWork(worksDir, id),
        save: work => saveWork(worksDir, work),
      },
    })
    const created = await adapter.startLogin(JSON.stringify({
      op: 'create',
      label: '甲',
      appId: 'wx1234567890abcd',
      appSecret: '0123456789abcdef0123456789abcdef',
    }))
    expect(created.accountId).toBeTypeOf('string')
    const updated = await adapter.startLogin(JSON.stringify({
      op: 'update',
      accountId: created.accountId,
      appSecret: 'abcdef0123456789abcdef0123456789',
    }))
    expect(updated.reason).not.toBe('unconfigured')
    expect(http.urls.some(url => url.includes('draft/add'))).toBe(false)
  })
})
