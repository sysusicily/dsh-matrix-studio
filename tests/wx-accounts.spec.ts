import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createWxAdapter } from '../src/modules/media/channels/wx/adapter.ts'
import type { WxHttp } from '../src/modules/media/channels/wx/http.ts'
import { invokeAdapter } from '../src/host/adapters.ts'
import { secretFile, worksDirectory, wxAccountsFile } from '../src/host/profile.ts'
import { readWxAccountSecrets } from '../src/host/secrets.ts'
import { readWork, saveWork, WorkStore } from '../src/host/store.ts'
import { wxAdapterFor } from '../src/host/wx.ts'
import { readBoardCache, writeWxSettings } from '../src/host/wx-files.ts'
import { createBlock, newWork, parseWork, withAccount, withDelivery, WorkStoreError, type Work } from '../src/shared/work.ts'
import type { ChannelAdapter } from '../src/shared/adapter.ts'

const APP_ID = 'wx1234567890abcd'
const APP_SECRET = '0123456789abcdef0123456789abcdef'
const OTHER_ID = 'wxabcdef1234567890'
const OTHER_SECRET = 'abcdef0123456789abcdef0123456789'
const MP_ID = 'wxmp1234567890ab'
const MP_SECRET = 'mpsecret0123456789abcdef012345'

const directories: string[] = []

afterEach(async () => {
  vi.unstubAllGlobals()
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

async function tempDir(): Promise<string> {
  const { mkdtemp } = await import('node:fs/promises')
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-accounts-'))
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

function datacube(url: string): unknown {
  if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN', expires_in: 7200 }
  if (url.includes('getusersummary')) return { list: [{ ref_date: '2026-11-30', new_user: 2, cancel_user: 0 }] }
  if (url.includes('getusercumulate')) return { list: [{ ref_date: '2026-11-30', cumulate_user: 9 }] }
  if (url.includes('getarticlesummary')) return { list: [] }
  if (url.includes('getweanalysisappiddailyvisittrend')) {
    return { list: [{ ref_date: '2026-11-30', session_cnt: 1, visit_pv: 2, visit_uv: 1, visit_uv_new: 1, stay_time_uv: 3, stay_time_session: 3, visit_depth: 1 }] }
  }
  if (url.includes('getweanalysisappiddailyretaininfo')) return { ref_date: '2026-11-30', visit_uv_new: [], visit_uv: [] }
  if (url.includes('getweanalysisappidvisitpage')) return { list: [] }
  if (url.includes('/cgi-bin/draft/count')) return { total_count: 0 }
  return { errcode: 0 }
}

async function writeLegacySecret(profile: string): Promise<void> {
  const path = secretFile(profile)
  await mkdir(join(profile, 'dsh-matrix-studio'), { recursive: true })
  await writeFile(path, `${JSON.stringify({
    version: 1,
    wx: { appId: APP_ID, appSecret: APP_SECRET },
    wxmp: { appId: MP_ID, appSecret: MP_SECRET },
  })}\n`, { mode: 0o600 })
}

function drafted(accountId: string, draftId: string): Work {
  const work = withAccount(withDelivery(newWork('wx'), draftId), accountId)
  return {
    ...work,
    blocks: [createBlock('title', 'title', '标题'), createBlock('p1', 'paragraph', '正文')],
  }
}

describe('official account roster', () => {
  it('turns a version 1 secret and two unbound works into one 公众号 account', async () => {
    const profile = await tempDir()
    await writeLegacySecret(profile)
    await writeWxSettings(profile, { author: '水槽', contentSourceUrl: 'https://example.com/a', openComment: true, fansOnlyComment: false })
    await writeFile(join(profile, 'dsh-matrix-studio', 'board-cache.json'), `${JSON.stringify({
      version: 1,
      officialAppId: APP_ID,
      users: { begin: '2026-11-24', end: '2026-11-30', newUser: 4, cancelUser: 1, cumulateUser: 20 },
      articles: {},
    })}\n`)
    const store = new WorkStore(worksDirectory(profile))
    const first = await store.create('wx')
    const second = await store.create('wx')
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(
      JSON.stringify({ errcode: 40013, errmsg: 'invalid appid' }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )))
    const adapter = wxAdapterFor(profile, store)
    const status = await adapter.loginStatus()
    expect(status.accounts).toHaveLength(1)
    expect(status.accounts?.[0]).toMatchObject({ label: '公众号', workCount: 2 })
    const accountId = status.accountId
    expect(accountId).toBe(status.accounts?.[0]?.id)
    expect((await readWork(store.worksDir as string, first.id)).accountId).toBe(accountId)
    expect((await readWork(store.worksDir as string, second.id)).accountId).toBe(accountId)
    const envelope = JSON.parse(await readFile(secretFile(profile), 'utf8')) as { version: number; wx?: unknown; wxmp?: { appId: string }; wxAccounts?: Record<string, { appSecret: string }> }
    expect(envelope.version).toBe(2)
    expect(envelope.wx).toBeUndefined()
    expect(envelope.wxmp).toEqual({ appId: MP_ID, appSecret: MP_SECRET })
    expect(envelope.wxAccounts?.[accountId ?? '']).toEqual({ appId: APP_ID, appSecret: APP_SECRET })
    const roster = JSON.parse(await readFile(wxAccountsFile(profile), 'utf8')) as { accounts: Array<{ label: string; author: string }>; worksMigrated: boolean }
    expect(roster.worksMigrated).toBe(true)
    expect(roster.accounts[0]).toMatchObject({ label: '公众号', author: '水槽' })
    expect(JSON.stringify(roster)).not.toContain(APP_SECRET)
    const cache = await readBoardCache(profile) as { official: Record<string, { users?: { newUser: number } }> }
    expect(cache.official[accountId ?? '']?.users?.newUser).toBe(4)
    expect(cache.official[APP_ID]).toBeUndefined()
    const again = await adapter.loginStatus()
    expect(again.accounts).toHaveLength(1)
    expect(again.accountId).toBe(accountId)
  })

  it('delivers with the work account secret and skips a work that has no account', async () => {
    const profile = await tempDir()
    const http = scriptedHttp((url, method, body) => {
      if (url.includes('/cgi-bin/token')) return { access_token: 'TOKEN', expires_in: 7200 }
      if (url.includes('/cgi-bin/draft/count')) return { total_count: 0 }
      if (url.includes('/cgi-bin/material/add_material') && method === 'FORM') return { media_id: 'COVER1' }
      if (url.includes('/cgi-bin/draft/add') && method === 'POST') {
        const parsed = JSON.parse(body ?? '{}') as { articles?: Array<{ author?: string }> }
        expect(parsed.articles?.[0]?.author).toBe('水槽')
        return { media_id: 'DRAFT1' }
      }
      throw new Error(`unexpected ${method} ${url}`)
    })
    const store = new WorkStore(worksDirectory(profile))
    const accounts = (await import('../src/host/wx-directory.ts')).accountDirectoryFor(profile, store.worksDir)
    const adapter = createWxAdapter({
      http,
      accounts,
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
        list: async () => (await import('../src/host/store.ts')).listWorks(store.worksDir as string).then(list => list.works),
      },
    })
    const created = await adapter.startLogin(JSON.stringify({ op: 'create', label: '甲', appId: APP_ID, appSecret: APP_SECRET }))
    const other = await adapter.startLogin(JSON.stringify({ op: 'create', label: '乙', appId: OTHER_ID, appSecret: OTHER_SECRET }))
    const accountA = created.accountId as string
    const accountB = other.accountId as string
    await adapter.startLogin(JSON.stringify({
      op: 'update', accountId: accountA, settings: { author: '水槽' },
    }))
    const owned = await store.create('wx', accountA)
    await saveWork(store.worksDir as string, {
      ...owned,
      title: '给家里挑洗碗机',
      blocks: [
        createBlock('title', 'title', '给家里挑洗碗机'),
        createBlock('p1', 'paragraph', '嵌入宽度不够。'),
      ],
    })
    const unbound = newWork('wx')
    await writeFile(join(store.worksDir as string, `${unbound.id}.json`), `${JSON.stringify({
      ...unbound,
      title: '还没有账号',
      blocks: [
        createBlock('title', 'title', '还没有账号'),
        createBlock('p1', 'paragraph', '正文'),
      ],
    })}\n`)
    await expect(saveWork(store.worksDir as string, unbound)).rejects.toThrow(/invalid account/)
    http.urls.length = 0
    const missed = await adapter.deliver(JSON.stringify({
      workId: unbound.id,
      accountId: accountB,
      cover: { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from([0xff, 0xd8, 0xff]).toString('base64') },
    }))
    expect(missed).toMatchObject({ status: 'failed', failure: 'failed' })
    expect(http.urls).toEqual([])
    const outcome = await adapter.deliver(JSON.stringify({
      workId: owned.id,
      accountId: accountB,
      cover: { filename: 'cover.jpg', mime: 'image/jpeg', base64: Buffer.from([0xff, 0xd8, 0xff]).toString('base64') },
    }))
    expect(outcome.work?.receipt).toEqual({ draftId: 'DRAFT1', fidelity: 'match' })
    expect(http.urls.some(url => url.includes(`appid=${APP_ID}`) && url.includes(`secret=${APP_SECRET}`))).toBe(true)
    expect(http.urls.some(url => url.includes(OTHER_SECRET))).toBe(false)
    expect(http.urls.join('\n')).not.toContain('draft/delete')
  })

  it('counts drafts per account and keeps the other account cache bucket', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(url => datacube(url))
    const store = new WorkStore(worksDirectory(profile))
    const { accountDirectoryFor } = await import('../src/host/wx-directory.ts')
    const accounts = accountDirectoryFor(profile, store.worksDir)
    const adapter = createWxAdapter({
      http,
      accounts,
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
        list: async () => (await import('../src/host/store.ts')).listWorks(store.worksDir as string).then(list => list.works),
      },
      cache: {
        read: () => readBoardCache(profile),
        write: value => import('../src/host/wx-files.ts').then(files => files.writeBoardCache(profile, value)),
      },
      mpVault: {
        read: async () => ({ appId: MP_ID, appSecret: MP_SECRET }),
        write: async () => undefined,
      },
    })
    const first = await adapter.startLogin(JSON.stringify({ op: 'create', label: '甲', appId: APP_ID, appSecret: APP_SECRET }))
    const second = await adapter.startLogin(JSON.stringify({ op: 'create', label: '乙', appId: OTHER_ID, appSecret: OTHER_SECRET }))
    const accountA = first.accountId as string
    const accountB = second.accountId as string
    await saveWork(store.worksDir as string, drafted(accountA, 'draft-a'))
    await saveWork(store.worksDir as string, drafted(accountB, 'draft-b'))
    http.urls.length = 0
    const loadedA = await adapter.board(JSON.stringify({ accountId: accountA }))
    expect(loadedA.board?.official.draftCount).toBe(1)
    expect(loadedA.board?.official.draftIds).toEqual(['draft-a'])
    const afterA = http.urls.length
    expect(afterA).toBeGreaterThan(0)
    const againA = await adapter.board(JSON.stringify({ accountId: accountA }))
    expect(againA.board?.official.draftCount).toBe(1)
    expect(http.urls.length).toBe(afterA)
    const loadedB = await adapter.board(JSON.stringify({ accountId: accountB }))
    expect(loadedB.board?.official.draftCount).toBe(1)
    expect(loadedB.board?.official.draftIds).toEqual(['draft-b'])
    expect(loadedA.board?.mini).toEqual(loadedB.board?.mini)
    expect(http.urls.length).toBeGreaterThan(afterA)
    const miniBefore = http.urls.filter(url => url.includes('getweanalysis')).length
    await adapter.board(JSON.stringify({ accountId: accountA, refresh: true }))
    expect(http.urls.filter(url => url.includes('getweanalysis')).length).toBeGreaterThan(miniBefore)
    const cached = await readBoardCache(profile) as { official: Record<string, { users?: { newUser: number } }> }
    expect(cached.official[accountA]?.users).toBeDefined()
    expect(cached.official[accountB]?.users).toBeDefined()
    await (await import('../src/host/secrets.ts')).writeWxAccountSecret(profile, accountA, { appId: 'wx9999999999999999', appSecret: APP_SECRET })
    await adapter.board(JSON.stringify({ accountId: accountA, refresh: true }))
    const replaced = await readBoardCache(profile) as { official: Record<string, { appId: string; users?: { newUser: number } }> }
    expect(replaced.official[accountA]?.appId).toBe('wx9999999999999999')
    expect(replaced.official[accountB]?.users).toEqual(cached.official[accountB]?.users)
    const unknown = await adapter.board(JSON.stringify({ accountId: 'missing-account' }))
    expect(unknown.board?.official).toMatchObject({ status: 'unconfigured', draftCount: 0 })
    expect(unknown.board?.mini.status).not.toBe('unconfigured')
  })

  it('creates, updates, removes, and saves the mini program without changing official defaults', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(url => {
      if (url.includes('appid=wxbad')) return { errcode: 40013, errmsg: 'invalid appid' }
      return datacube(url)
    })
    const store = new WorkStore(worksDirectory(profile))
    const { accountDirectoryFor } = await import('../src/host/wx-directory.ts')
    const adapter = createWxAdapter({
      http,
      accounts: accountDirectoryFor(profile, store.worksDir),
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
        list: async () => (await import('../src/host/store.ts')).listWorks(store.worksDir as string).then(list => list.works),
      },
      mpVault: {
        read: async () => (await import('../src/host/secrets.ts')).readWxMpCredentials(profile),
        write: async credentials => {
          const { writeWxMpCredentials } = await import('../src/host/secrets.ts')
          await writeWxMpCredentials(profile, credentials)
        },
        clear: async () => undefined,
      },
    })
    const failed = await adapter.startLogin(JSON.stringify({
      op: 'create', label: '甲', appId: 'wxbad00000000000', appSecret: APP_SECRET,
    }))
    expect(failed.accounts).toHaveLength(1)
    expect(failed.reason).not.toBe('ok')
    const created = failed.accountId as string
    const duplicate = await adapter.startLogin(JSON.stringify({
      op: 'create', label: '乙', appId: 'wxbad00000000000', appSecret: OTHER_SECRET,
    }))
    expect(duplicate.reason).toBe('duplicate')
    expect(duplicate.accounts).toHaveLength(1)
    const kept = await readWxAccountSecrets(profile)
    expect(kept?.[created]?.appSecret).toBe(APP_SECRET)
    const renamed = await adapter.startLogin(JSON.stringify({
      op: 'update', accountId: created, label: '厨房', appSecret: '', settings: { author: '水槽' },
    }))
    expect(renamed.draftAuthor).toBe('水槽')
    expect((await readWxAccountSecrets(profile))?.[created]?.appSecret).toBe(APP_SECRET)
    const badUrl = await adapter.startLogin(JSON.stringify({
      op: 'update', accountId: created, settings: { contentSourceUrl: 'notaurl' },
    }))
    expect(badUrl.reason).toBe('source-url')
    expect(badUrl.draftAuthor).toBe('水槽')
    const owned = await store.create('wx', created)
    const locked = await adapter.startLogin(JSON.stringify({
      op: 'update', accountId: created, appId: OTHER_ID, appSecret: OTHER_SECRET,
    }))
    expect(locked.accounts?.[0]?.appIdMask).toContain('0000')
    expect((await readWxAccountSecrets(profile))?.[created]?.appId).toBe('wxbad00000000000')
    const blocked = await adapter.startLogin(JSON.stringify({ op: 'remove', accountId: created }))
    expect(blocked.reason).toBe('has-works')
    expect(blocked.accounts).toHaveLength(1)
    expect(http.urls.join('\n')).not.toContain('draft/delete')
    await store.remove(owned.id)
    const mini = await adapter.startLogin(JSON.stringify({
      op: 'save-mini', accountId: created, mpAppId: MP_ID, mpAppSecret: MP_SECRET,
    }))
    expect(mini.draftAuthor).toBe('水槽')
    expect(mini.mpAppIdMask).toContain('90ab')
    const removed = await adapter.startLogin(JSON.stringify({ op: 'remove', accountId: created }))
    expect(removed.accounts).toEqual([])
    expect(await readWxAccountSecrets(profile)).toEqual({})
  })

  it('rejects an account id on a Xiaohongshu work and requires one after migration', async () => {
    expect(() => parseWork({ ...newWork('xhs'), accountId: 'acct-1' })).toThrow(WorkStoreError)
    const profile = await tempDir()
    const http = scriptedHttp(url => datacube(url))
    const store = new WorkStore(worksDirectory(profile))
    const { accountDirectoryFor } = await import('../src/host/wx-directory.ts')
    const adapter = createWxAdapter({
      http,
      accounts: accountDirectoryFor(profile, store.worksDir),
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
      },
    })
    const created = await adapter.startLogin(JSON.stringify({
      op: 'create', label: '甲', appId: APP_ID, appSecret: APP_SECRET,
    }))
    const { apply } = await import('../src/host/index.ts')
    const { Context } = await import('@deepseek-ai/cordis')
    const { MemorySessions } = await import('./harness.ts')
    const ctx = new Context()
    new MemorySessions(ctx)
    const remote = apply(ctx, { profileDir: profile })
    await expect(remote.createWork('wx', '', '')).rejects.toThrow(/invalid account/)
    const work = await remote.createWork('wx', created.accountId ?? '', '')
    expect(work.accountId).toBe(created.accountId)
  })

  it('keeps authors apart, probes one account, rotates a secret, and ignores a blank label', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(url => datacube(url))
    const store = new WorkStore(worksDirectory(profile))
    const { accountDirectoryFor } = await import('../src/host/wx-directory.ts')
    const adapter = createWxAdapter({
      http,
      accounts: accountDirectoryFor(profile, store.worksDir),
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
        list: async () => (await import('../src/host/store.ts')).listWorks(store.worksDir as string).then(list => list.works),
      },
      cache: {
        read: () => readBoardCache(profile),
        write: value => import('../src/host/wx-files.ts').then(files => files.writeBoardCache(profile, value)),
      },
    })
    const blank = await adapter.startLogin(JSON.stringify({
      op: 'create', label: '   ', appId: APP_ID, appSecret: APP_SECRET,
    }))
    expect(blank.accounts ?? []).toHaveLength(0)
    const first = await adapter.startLogin(JSON.stringify({ op: 'create', label: '甲', appId: APP_ID, appSecret: APP_SECRET }))
    const second = await adapter.startLogin(JSON.stringify({ op: 'create', label: '乙', appId: OTHER_ID, appSecret: OTHER_SECRET }))
    const accountA = first.accountId as string
    const accountB = second.accountId as string
    await adapter.startLogin(JSON.stringify({ op: 'update', accountId: accountA, settings: { author: '水槽' } }))
    await adapter.startLogin(JSON.stringify({ op: 'update', accountId: accountB, settings: { author: '厨房' } }))
    const statusA = await adapter.loginStatus(JSON.stringify({ accountId: accountA }))
    const statusB = await adapter.loginStatus(JSON.stringify({ accountId: accountB }))
    expect(statusA.draftAuthor).toBe('水槽')
    expect(statusB.draftAuthor).toBe('厨房')
    http.urls.length = 0
    await adapter.loginStatus(JSON.stringify({ accountId: accountA }))
    expect(http.urls.some(url => url.includes(APP_SECRET))).toBe(true)
    expect(http.urls.some(url => url.includes(OTHER_SECRET))).toBe(false)
    const rotatedSecret = 'fedcba9876543210fedcba9876543210'
    http.urls.length = 0
    await adapter.startLogin(JSON.stringify({ op: 'update', accountId: accountA, appSecret: rotatedSecret }))
    expect((await readWxAccountSecrets(profile))?.[accountA]?.appSecret).toBe(rotatedSecret)
    expect(http.urls.some(url => url.includes(rotatedSecret))).toBe(true)
    const untouched = (await readWxAccountSecrets(profile))?.[accountA]?.appSecret
    await adapter.startLogin(JSON.stringify({ accountId: accountA, appSecret: APP_SECRET }))
    expect((await readWxAccountSecrets(profile))?.[accountA]?.appSecret).toBe(untouched)
    await saveWork(store.worksDir as string, drafted(accountA, 'draft-a'))
    await adapter.startLogin(JSON.stringify({ op: 'update', accountId: accountA, clearCredentials: true }))
    const missingSecret = await adapter.board(JSON.stringify({ accountId: accountA }))
    expect(missingSecret.board?.official).toMatchObject({ status: 'unconfigured', draftCount: 1, draftIds: ['draft-a'] })
  })

  it('gives unbound works to the first account only', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(url => datacube(url))
    const store = new WorkStore(worksDirectory(profile))
    const earlier = await store.create('wx')
    const later = await store.create('wx')
    const { accountDirectoryFor } = await import('../src/host/wx-directory.ts')
    const adapter = createWxAdapter({
      http,
      accounts: accountDirectoryFor(profile, store.worksDir),
    })
    const first = await adapter.startLogin(JSON.stringify({ op: 'create', label: '甲', appId: APP_ID, appSecret: APP_SECRET }))
    expect((await readWork(store.worksDir as string, earlier.id)).accountId).toBe(first.accountId)
    expect((await readWork(store.worksDir as string, later.id)).accountId).toBe(first.accountId)
    await adapter.startLogin(JSON.stringify({ op: 'create', label: '乙', appId: OTHER_ID, appSecret: OTHER_SECRET }))
    expect((await readWork(store.worksDir as string, earlier.id)).accountId).toBe(first.accountId)
    expect((await readWork(store.worksDir as string, later.id)).accountId).toBe(first.accountId)
  })

  it('keeps an account when the probe returns whitelist', async () => {
    const profile = await tempDir()
    const http = scriptedHttp(() => ({ errcode: 40164, errmsg: 'invalid ip whitelist' }))
    const store = new WorkStore(worksDirectory(profile))
    const { accountDirectoryFor } = await import('../src/host/wx-directory.ts')
    const adapter = createWxAdapter({
      http,
      accounts: accountDirectoryFor(profile, store.worksDir),
    })
    const created = await adapter.startLogin(JSON.stringify({
      op: 'create', label: '甲', appId: APP_ID, appSecret: APP_SECRET,
    }))
    expect(created.reason).toBe('whitelist')
    expect(created.accounts).toHaveLength(1)
    expect((await readWxAccountSecrets(profile))?.[created.accountId ?? '']?.appSecret).toBe(APP_SECRET)
  })

  it('passes login status input through the dispatcher', async () => {
    let seen = ''
    const adapter = {
      async loginStatus(input?: string) {
        seen = input ?? ''
        return { status: 'logged-out' as const, loggedIn: false }
      },
    } as ChannelAdapter
    await invokeAdapter(adapter, 'loginStatus', '{"accountId":"acct-1"}')
    expect(seen).toBe('{"accountId":"acct-1"}')
    const ignored = {
      async loginStatus() {
        seen = 'ignored'
        return { status: 'logged-out' as const, loggedIn: false }
      },
    } as ChannelAdapter
    await invokeAdapter(ignored, 'loginStatus', '{"accountId":"acct-1"}')
    expect(seen).toBe('ignored')
  })
})
