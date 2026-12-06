import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createWxAdapter } from '../src/modules/media/channels/wx/adapter.ts'
import { boardDates } from '../src/modules/media/channels/wx/board.ts'
import type { WxHttp } from '../src/modules/media/channels/wx/http.ts'
import { readWork, saveWork, WorkStore } from '../src/host/store.ts'
import { worksDirectory } from '../src/host/profile.ts'
import { withDelivery } from '../src/shared/work.ts'

const APP_ID = 'wx1234567890abcd'
const APP_SECRET = '0123456789abcdef0123456789abcdef'
const TOKEN = 'TOKENVALUE7200'
const NOW = new Date('2026-12-01T02:00:00.000Z')

const directories: string[] = []

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

function scriptedHttp(handler: (url: string, body?: string) => unknown): WxHttp & { urls: string[] } {
  const urls: string[] = []
  return {
    urls,
    async get(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(handler(url)) }
    },
    async postJson(url, body) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(handler(url, JSON.stringify(body))) }
    },
    async postForm(url) {
      urls.push(url)
      return { status: 200, text: JSON.stringify(handler(url)) }
    },
  }
}

describe('wechat data board', () => {
  it('uses Beijing dates ending yesterday', () => {
    expect(boardDates(NOW)).toEqual([
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
    ])
  })

  it('sums official figures, keeps mini program empty, and skips a second pull', async () => {
    const profile = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-board-'))
    directories.push(profile)
    const http = scriptedHttp((url, body) => {
      if (url.includes('/cgi-bin/token')) return { access_token: TOKEN, expires_in: 7200 }
      if (url.includes('getusersummary')) {
        return { list: [
          { ref_date: '2026-11-30', user_source: 0, new_user: 4, cancel_user: 1 },
          { ref_date: '2026-11-30', user_source: 1, new_user: 2, cancel_user: 0 },
        ] }
      }
      if (url.includes('getusercumulate')) {
        return { list: [
          { ref_date: '2026-11-29', cumulate_user: 10 },
          { ref_date: '2026-11-30', cumulate_user: 15 },
        ] }
      }
      if (url.includes('getarticlesummary')) {
        const parsed = JSON.parse(body ?? '{}') as { begin_date?: string }
        if (parsed.begin_date === '2026-11-30') {
          return { list: [
            { title: '先量水槽', int_page_read_user: 8, int_page_read_count: 11, ori_page_read_count: 2, share_count: 3, add_to_fav_count: 1 },
            { title: '旧文', int_page_read_user: 1, int_page_read_count: 1, ori_page_read_count: 0, share_count: 0, add_to_fav_count: 0 },
          ] }
        }
        if (parsed.begin_date === '2026-11-29') {
          return { list: [
            { title: '先量水槽', int_page_read_user: 2, int_page_read_count: 4, ori_page_read_count: 0, share_count: 1, add_to_fav_count: 0 },
          ] }
        }
        return { list: [] }
      }
      throw new Error(`unexpected ${url}`)
    })
    let cache: unknown
    const store = new WorkStore(worksDirectory(profile))
    const created = await store.create('wx')
    await saveWork(store.worksDir as string, withDelivery(created, 'DRAFT1'))
    const adapter = createWxAdapter({
      http,
      now: () => NOW.toISOString(),
      vault: {
        async read() { return { appId: APP_ID, appSecret: APP_SECRET } },
        async write() { /* unused */ },
      },
      cache: {
        async read() { return cache },
        async write(value) { cache = value },
      },
      works: {
        read: id => readWork(store.worksDir as string, id),
        save: work => saveWork(store.worksDir as string, work),
        list: async () => (await store.list()).works,
      },
    })
    const first = await adapter.board('')
    expect(first.board?.official).toMatchObject({
      status: 'ok',
      newUser: 6,
      cancelUser: 1,
      cumulateUser: 15,
      draftCount: 1,
      draftIds: ['DRAFT1'],
    })
    expect(first.board?.official.articles[0]).toMatchObject({ title: '先量水槽', readCount: 15, readUser: 10, shareCount: 4 })
    expect(first.board?.mini.status).toBe('unconfigured')
    expect(http.urls.some(url => url.includes('getweanalysis'))).toBe(false)
    expect(JSON.stringify(first)).not.toContain(APP_SECRET)
    expect(JSON.stringify(first)).not.toContain(TOKEN)
    const calls = http.urls.length
    const second = await adapter.board('')
    expect(second.board?.official.newUser).toBe(6)
    expect(http.urls.length).toBe(calls)
    const refreshed = await adapter.board(JSON.stringify({ refresh: true }))
    expect(refreshed.board?.official.cumulateUser).toBe(15)
    expect(http.urls.length).toBeGreaterThan(calls)
  })
})
