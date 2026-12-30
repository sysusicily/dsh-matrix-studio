import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { articleFromHtml, evidenceFromArticle, hitsFromHtml } from '../src/modules/media/channels/wx/articles.ts'
import { createWxAdapter, type WxVault } from '../src/modules/media/channels/wx/adapter.ts'
import type { WxHttp } from '../src/modules/media/channels/wx/http.ts'
import { explainWechatError } from '../src/modules/media/channels/wx/probe.ts'
import {
  clearWxCredentials,
  clearWxMpCredentials,
  readWxCredentials,
  readWxMpCredentials,
  writeWxCredentials,
  writeWxMpCredentials,
} from '../src/host/secrets.ts'
import { readWxSettings, writeWxSettings } from '../src/host/wx-files.ts'
import { secretFile, worksDirectory } from '../src/host/profile.ts'
import { readWork, saveWork, WorkStore } from '../src/host/store.ts'
import { createBlock, withEvidence } from '../src/shared/work.ts'

const APP_ID = 'wx1234567890abcd'
const APP_SECRET = '0123456789abcdef0123456789abcdef'
const TOKEN = 'TOKENVALUE7200'

const directories: string[] = []

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

async function tempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-wx-'))
  directories.push(dir)
  return dir
}

function scriptedHttp(handler: (url: string, method: string, body?: string) => unknown): WxHttp & { urls: string[] } {
  const urls: string[] = []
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
    async get(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(answer(url, 'GET')) }
    },
    async postJson(url, body) {
      urls.push(url)
      if (url.includes('draft/add')) lastDraft = body
      return { status: 200, text: JSON.stringify(answer(url, 'POST', JSON.stringify(body))) }
    },
    async postForm(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(handler(url, 'FORM')) }
    },
  }
}

function vaultFor(profile: string): WxVault {
  return {
    read: () => readWxCredentials(profile),
    write: credentials => writeWxCredentials(profile, credentials),
  }
}

const ARTICLE_URL = 'https://mp.weixin.qq.com/s?__biz=biz&mid=1&idx=1&sn=articleSn1'
const ARTICLE_HTML = [
  '<html><head><meta property="og:title" content="水槽量完再买" /></head>',
  '<body><div id="js_content"><p>嵌入宽度不够。</p></div>',
  '<script>var ct = "1700000000";</script></body></html>',
].join('')

describe('wechat channel', () => {
  it('stores credentials owner-only, masks them, and does not copy them onto a work', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(url => {
      if (url.includes('/cgi-bin/token')) return { errcode: 40125, errmsg: 'invalid appsecret' }
      throw new Error(`unexpected ${url}`)
    })
    const adapter = createWxAdapter({ http, vault: vaultFor(profile) })
    const outcome = await adapter.startLogin(JSON.stringify({ appId: APP_ID, appSecret: APP_SECRET }))
    expect(outcome).toMatchObject({
      status: 'denied',
      loggedIn: false,
      reason: 'credentials',
      appIdMask: '••••abcd',
      secretMask: '••••cdef',
    })
    expect(JSON.stringify(outcome)).not.toContain(APP_SECRET)
    expect(JSON.stringify(outcome)).not.toContain(TOKEN)
    expect(http.urls).toHaveLength(1)
    expect(http.urls[0]).toContain('/cgi-bin/token')
    expect(http.urls[0]).not.toContain('draft')
    const secretPath = secretFile(profile)
    expect((await stat(secretPath)).mode & 0o777).toBe(0o600)
    const secretText = await readFile(secretPath, 'utf8')
    expect(secretText).toContain(APP_SECRET)
    expect(secretText).not.toContain('access_token')
    const works = worksDirectory(profile)
    const store = new WorkStore(works)
    const work = await store.create('wx')
    const stored = await readFile(join(works, `${work.id}.json`), 'utf8')
    expect(stored).not.toContain(APP_SECRET)
    expect(stored).not.toContain(APP_ID)
  })

  it('names permission, whitelist, and unknown platform errors, and skips the draft call', async () => {
    expect(explainWechatError(48001, 'api unauthorized')).toEqual({ code: 'permission' })
    expect(explainWechatError(40164, 'invalid ip 1.2.3.4, not in whitelist')).toEqual({ code: 'whitelist' })
    expect(explainWechatError(99999, 'system busy hint')).toEqual({ code: 'platform', detail: 'system busy hint' })

    const profile = await tempDir()
    const cases = [
      { errcode: 48001, errmsg: 'api unauthorized', reason: 'permission' },
      { errcode: 40164, errmsg: 'invalid ip, not in whitelist', reason: 'whitelist' },
      { errcode: 40164, errmsg: 'invalid ip 114.242.248.12 ipv6 ::ffff:114.242.248.12, not in whitelist rid: abc', reason: 'whitelist', expectedDetail: '114.242.248.12' },
      { errcode: 40164, errmsg: 'invalid ip ::ffff:203.0.113.9, not in whitelist rid: def', reason: 'whitelist', expectedDetail: '203.0.113.9' },
      { errcode: 40164, errmsg: 'invalid ip 240e:390:1234::1, not in whitelist rid: ghi', reason: 'whitelist', expectedDetail: '240e:390:1234::1' },
      { errcode: 99999, errmsg: 'system busy hint', reason: 'platform', expectedDetail: 'system busy hint' },
    ]
    for (const item of cases) {
      const http = scriptedHttp(url => {
        if (url.includes('/cgi-bin/token')) return { access_token: TOKEN, expires_in: 7200 }
        if (url.includes('/cgi-bin/draft/count')) return { errcode: item.errcode, errmsg: item.errmsg }
        throw new Error(`unexpected ${url}`)
      })
      const adapter = createWxAdapter({ http, vault: vaultFor(profile) })
      await writeWxCredentials(profile, { appId: APP_ID, appSecret: APP_SECRET })
      const outcome = await adapter.loginStatus()
      expect(outcome.reason).toBe(item.reason)
      expect(outcome.loggedIn).toBe(false)
      if (item.expectedDetail) expect(outcome.detail).toBe(item.expectedDetail)
      expect(http.urls.some(url => url.includes('add_material') || url.includes('draft/add'))).toBe(false)
      expect(JSON.stringify(outcome)).not.toContain(APP_SECRET)
      expect(JSON.stringify(outcome)).not.toContain(TOKEN)
    }
  })

  it('does not call the draft API without a cover or while a patch is pending', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(() => {
      throw new Error('no request')
    })
    const store = new WorkStore(worksDirectory(profile))
    const created = await store.create('wx')
    const adapter = createWxAdapter({
      http,
      vault: vaultFor(profile),
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
      },
    })
    await writeWxCredentials(profile, { appId: APP_ID, appSecret: APP_SECRET })
    const missing = await adapter.deliver(JSON.stringify({ workId: created.id }))
    expect(missing).toMatchObject({ status: 'denied', reason: 'cover' })
    const pending = await adapter.deliver(JSON.stringify({
      workId: created.id,
      pending: true,
      cover: { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from([1, 2, 3]).toString('base64') },
    }))
    expect(pending).toMatchObject({ status: 'denied', reason: 'pending' })
    expect(http.urls).toEqual([])
    expect(await readWxCredentials(profile)).toEqual({ appId: APP_ID, appSecret: APP_SECRET })
  })

  it('writes accepted blocks and the cover, then stores the draft id on the work', async () => {
    const profile = await tempDir()
    const http = scriptedHttp((url, method, body) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN, expires_in: 7200 }
      if (url.includes('/cgi-bin/material/add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('/cgi-bin/draft/add') && method === 'POST') {
        const parsed = JSON.parse(body ?? '{}') as { articles: Array<{ title: string; digest: string; content: string; thumb_media_id: string }> }
        expect(parsed.articles[0]).toMatchObject({
          title: '给家里挑洗碗机',
          digest: '先量水槽',
          thumb_media_id: 'COVER1',
        })
        expect(parsed.articles[0].content).toContain('嵌入宽度不够')
        return { media_id: 'DRAFT1' }
      }
      throw new Error(`unexpected ${method} ${url}`)
    })
    const store = new WorkStore(worksDirectory(profile))
    const created = await store.create('wx')
    await saveWork(store.worksDir as string, {
      ...created,
      title: '给家里挑洗碗机',
      blocks: [
        createBlock('title', 'title', '给家里挑洗碗机'),
        createBlock('digest', 'digest', '先量水槽'),
        createBlock('p1', 'paragraph', '嵌入宽度不够。'),
      ],
    })
    const adapter = createWxAdapter({
      http,
      vault: vaultFor(profile),
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
      },
    })
    await writeWxCredentials(profile, { appId: APP_ID, appSecret: APP_SECRET })
    const outcome = await adapter.deliver(JSON.stringify({
      workId: created.id,
      cover: { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from([0xff, 0xd8, 0xff]).toString('base64') },
    }))
    expect(outcome.work?.status).toBe('已交付')
    expect(outcome.work?.receipt).toEqual({ draftId: 'DRAFT1', fidelity: 'match' })
    expect(outcome.work?.blocks.map(block => block.revision)).toEqual([1, 1, 1])
    expect(http.urls.map(url => url.split('?')[0])).toEqual([
      'https://api.weixin.qq.com/cgi-bin/token',
      'https://api.weixin.qq.com/cgi-bin/material/add_material',
      'https://api.weixin.qq.com/cgi-bin/draft/add',
      'https://api.weixin.qq.com/cgi-bin/draft/get',
    ])
    expect(http.urls.join('\n')).not.toContain('message/mass')
    expect(http.urls.join('\n')).not.toContain('freepublish')
    const text = await readFile(join(store.worksDir as string, `${created.id}.json`), 'utf8')
    expect(text).toContain('DRAFT1')
    expect(text).not.toContain(APP_SECRET)
    expect(text).not.toContain(TOKEN)
    expect(text).not.toContain('access_token')
    expect(JSON.stringify(outcome)).not.toContain(APP_SECRET)
    expect(JSON.stringify(outcome)).not.toContain(TOKEN)
  })

  it('keeps only an article that opens, with source, time, and excerpt, and leaves blocks unchanged', async () => {
    const opened: string[] = []
    const adapter = createWxAdapter({
      now: () => '2026-11-28T00:00:00.000Z',
      async search() {
        return [
          { title: '水槽', url: ARTICLE_URL, snippet: '' },
          { title: '打不开', url: 'https://mp.weixin.qq.com/s/closedOne', snippet: '' },
          { title: '不是文章', url: 'https://mp.weixin.qq.com/s/notArticle', snippet: '' },
          { title: '博客', url: 'https://example.com/post', snippet: '' },
        ]
      },
      async open(url) {
        opened.push(url)
        if (url === ARTICLE_URL) return ARTICLE_HTML
        if (url.endsWith('notArticle')) return '<html><title>广告</title><body>不是正文</body></html>'
        return undefined
      },
    })
    const found = await adapter.search('水槽')
    expect(opened).toEqual([ARTICLE_URL, 'https://mp.weixin.qq.com/s/closedOne', 'https://mp.weixin.qq.com/s/notArticle'])
    expect(found.notes).toHaveLength(1)
    const note = found.notes?.[0]
    expect(note).toMatchObject({
      title: '水槽量完再买',
      source: ARTICLE_URL,
      excerpt: '嵌入宽度不够。',
      publishedAt: '2023-11-14T22:13:20.000Z',
    })
    const evidence = evidenceFromArticle(note!, 'evidence1', '2026-11-28T00:00:00.000Z')
    expect(evidence).toEqual({
      id: 'evidence1',
      source: ARTICLE_URL,
      capturedAt: '2023-11-14T22:13:20.000Z',
      excerpt: '嵌入宽度不够。',
    })
    const profile = await tempDir()
    const store = new WorkStore(worksDirectory(profile))
    const created = await store.create('wx')
    await saveWork(store.worksDir as string, {
      ...created,
      blocks: [createBlock('p1', 'paragraph', '原文')],
    })
    const kept = await store.addEvidence(created.id, evidence)
    expect(kept.status).toBe('创作中')
    expect(kept.blocks).toEqual([{ id: 'p1', kind: 'paragraph', revision: 1, text: '原文' }])
    expect(JSON.stringify(kept)).not.toContain(APP_SECRET)
    const empty = await adapter.search('   ')
    expect(empty).toEqual({ status: 'ok', notes: [] })
    expect(hitsFromHtml(`<a href="https://example.com/no">跳过</a><a href="//duckduckgo.com/l/?uddg=${encodeURIComponent(ARTICLE_URL)}">文章</a>`).map(hit => hit.url)).toEqual([ARTICLE_URL])
    expect(articleFromHtml(ARTICLE_URL, '<html></html>', '2026-11-28T00:00:00.000Z')).toBeUndefined()
  })

  it('does not call a mass-send or publish API', async () => {
    const files = ['src/host/wx.ts', 'src/host/secrets.ts', 'src/host/remote.ts', 'src/host/adapters.ts']
    const wxDir = 'src/modules/media/channels/wx'
    for (const name of await readdir(wxDir)) {
      if (name.endsWith('.ts')) files.push(join(wxDir, name))
    }
    const source = (await Promise.all(files.map(file => readFile(file, 'utf8')))).join('\n')
    expect(source).not.toContain('message/mass')
    expect(source).not.toContain('freepublish')
    expect(source).not.toContain('sendall')
  })

  it('shows unconfigured when the secret file cannot be read', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(() => {
      throw new Error('no request')
    })
    await writeFile(secretFile(profile), '{', { mode: 0o600 }).catch(async () => {
      const { mkdir } = await import('node:fs/promises')
      await mkdir(join(profile, 'dsh-matrix-studio'), { recursive: true })
      await writeFile(secretFile(profile), '{', { mode: 0o600 })
    })
    const adapter = createWxAdapter({ http, vault: vaultFor(profile) })
    expect(await adapter.loginStatus()).toMatchObject({ status: 'unconfigured', loggedIn: false, reason: 'unconfigured' })
    expect(http.urls).toEqual([])
  })

  it('stores draft defaults apart from the secret and sends them with the draft', async () => {
    const profile = await tempDir()
    let drafted: { author?: string; content_source_url?: string; need_open_comment?: number; only_fans_can_comment?: number } | undefined
    const http = scriptedHttp((url, method, body) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN, expires_in: 7200 }
      if (url.includes('/cgi-bin/draft/count')) return { total_count: 1 }
      if (url.includes('/cgi-bin/material/add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('/cgi-bin/draft/add') && method === 'POST') {
        const parsed = JSON.parse(body ?? '{}') as { articles: Array<Record<string, unknown>> }
        drafted = parsed.articles[0] as typeof drafted
        return { media_id: 'DRAFT9' }
      }
      throw new Error(`unexpected ${method} ${url}`)
    })
    const store = new WorkStore(worksDirectory(profile))
    const created = await store.create('wx')
    await saveWork(store.worksDir as string, {
      ...created,
      title: '给家里挑洗碗机',
      blocks: [
        createBlock('title', 'title', '给家里挑洗碗机'),
        createBlock('digest', 'digest', '先量水槽'),
        createBlock('p1', 'paragraph', '嵌入宽度不够。'),
      ],
    })
    const adapter = createWxAdapter({
      http,
      vault: vaultFor(profile),
      settings: {
        read: () => readWxSettings(profile),
        write: settings => writeWxSettings(profile, settings),
      },
      mpVault: {
        read: () => readWxMpCredentials(profile),
        write: credentials => writeWxMpCredentials(profile, credentials),
      },
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
      },
    })
    const saved = await adapter.startLogin(JSON.stringify({
      appId: APP_ID,
      appSecret: APP_SECRET,
      settings: {
        author: '水槽',
        contentSourceUrl: 'https://example.com/source',
        openComment: true,
        fansOnlyComment: true,
      },
      mpAppId: 'wxmp1234567890ab',
      mpAppSecret: 'mpsecret0123456789abcdef012345',
    }))
    expect(saved).toMatchObject({
      status: 'ready',
      draftAuthor: '水槽',
      draftSourceUrl: 'https://example.com/source',
      openComment: true,
      fansOnlyComment: true,
      mpAppIdMask: '••••90ab',
      secretMask: '••••cdef',
    })
    const settingsText = await readFile(join(profile, 'dsh-matrix-studio', 'wx-settings.json'), 'utf8')
    expect(settingsText).toContain('水槽')
    expect(settingsText).not.toContain(APP_SECRET)
    expect(await readWxCredentials(profile)).toEqual({ appId: APP_ID, appSecret: APP_SECRET })
    expect((await readWxMpCredentials(profile))?.appId).toBe('wxmp1234567890ab')
    const outcome = await adapter.deliver(JSON.stringify({
      workId: created.id,
      cover: { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from([0xff, 0xd8, 0xff]).toString('base64') },
      contentSourceUrl: 'https://example.com/this-one',
    }))
    expect(drafted).toMatchObject({
      author: '水槽',
      content_source_url: 'https://example.com/this-one',
      need_open_comment: 1,
      only_fans_can_comment: 1,
    })
    expect(outcome.work?.blocks.find(block => block.kind === 'source')?.text).toBe('https://example.com/this-one')
    expect(http.urls.join('\n')).not.toContain('freepublish')
    const refused = await adapter.startLogin(JSON.stringify({
      settings: { author: '水槽', contentSourceUrl: 'notaurl', openComment: false, fansOnlyComment: true },
    }))
    expect(refused.reason).toBe('source-url')
    expect((await readWxSettings(profile)).contentSourceUrl).toBe('https://example.com/source')
    expect((await readWxSettings(profile)).fansOnlyComment).toBe(true)
  })

  it('returns the saved account when the probe does not answer', async () => {
    const profile = await tempDir()
    await writeWxCredentials(profile, { appId: APP_ID, appSecret: APP_SECRET })
    await writeWxSettings(profile, {
      author: '水槽',
      contentSourceUrl: 'https://example.com/a',
      openComment: true,
      fansOnlyComment: false,
    })
    let answered = false
    const http: WxHttp = {
      async get() {
        await new Promise(resolve => { setTimeout(resolve, 40) })
        answered = true
        return { status: 200, text: JSON.stringify({ access_token: TOKEN, expires_in: 7200 }) }
      },
      async postJson() {
        throw new Error('no post')
      },
      async postForm() {
        throw new Error('no form')
      },
    }
    const adapter = createWxAdapter({
      http,
      probeTimeoutMs: 10,
      vault: vaultFor(profile),
      settings: {
        read: () => readWxSettings(profile),
        write: settings => writeWxSettings(profile, settings),
      },
    })
    const started = Date.now()
    const outcome = await adapter.loginStatus()
    expect(Date.now() - started).toBeLessThan(35)
    expect(outcome).toMatchObject({
      status: 'denied',
      reason: 'network',
      loggedIn: false,
      appIdMask: '••••abcd',
      draftAuthor: '水槽',
      draftSourceUrl: 'https://example.com/a',
      openComment: true,
    })
    expect(JSON.stringify(outcome)).not.toContain(APP_SECRET)
    await new Promise(resolve => { setTimeout(resolve, 50) })
    expect(answered).toBe(true)
  })

  it('patches one draft field and can clear each saved secret pair', async () => {
    const profile = await tempDir()
    await writeWxCredentials(profile, { appId: APP_ID, appSecret: APP_SECRET })
    await writeWxMpCredentials(profile, { appId: 'wxmp1234567890ab', appSecret: 'mpsecret0123456789abcdef012345' })
    await writeWxSettings(profile, {
      author: '水槽',
      contentSourceUrl: 'https://example.com/a',
      openComment: true,
      fansOnlyComment: true,
    })
    const http = scriptedHttp(url => {
      if (url.includes('/cgi-bin/token')) return { errcode: 40013, errmsg: 'invalid appid' }
      throw new Error(`unexpected ${url}`)
    })
    const adapter = createWxAdapter({
      http,
      vault: {
        read: () => readWxCredentials(profile),
        write: credentials => writeWxCredentials(profile, credentials),
        clear: () => clearWxCredentials(profile),
      },
      mpVault: {
        read: () => readWxMpCredentials(profile),
        write: credentials => writeWxMpCredentials(profile, credentials),
        clear: () => clearWxMpCredentials(profile),
      },
      settings: {
        read: () => readWxSettings(profile),
        write: settings => writeWxSettings(profile, settings),
      },
    })
    const renamed = await adapter.startLogin(JSON.stringify({ settings: { author: '厨房' } }))
    expect(renamed).toMatchObject({
      appIdMask: '••••abcd',
      draftAuthor: '厨房',
      draftSourceUrl: 'https://example.com/a',
      openComment: true,
      fansOnlyComment: true,
      mpAppIdMask: '••••90ab',
    })
    expect(JSON.stringify(renamed)).not.toContain(APP_SECRET)
    const cleared = await adapter.startLogin(JSON.stringify({ clearCredentials: true, settings: { contentSourceUrl: '' } }))
    expect(cleared.appIdMask).toBeUndefined()
    expect(cleared.secretMask).toBeUndefined()
    expect(cleared).toMatchObject({ draftAuthor: '厨房', draftSourceUrl: '', mpAppIdMask: '••••90ab' })
    expect(await readWxCredentials(profile)).toBeUndefined()
    expect((await readWxMpCredentials(profile))?.appId).toBe('wxmp1234567890ab')
    const miniCleared = await adapter.startLogin(JSON.stringify({ clearMp: true }))
    expect(miniCleared.mpAppIdMask).toBeUndefined()
    expect(miniCleared.mpSecretMask).toBeUndefined()
    expect(await readWxMpCredentials(profile)).toBeUndefined()
    expect(JSON.stringify(miniCleared)).not.toContain('mpsecret0123456789abcdef012345')
  })
})
