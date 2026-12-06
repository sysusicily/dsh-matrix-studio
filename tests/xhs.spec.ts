import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createXhsAdapter } from '../src/modules/media/channels/xhs/adapter.ts'
import { readQrImage, type XhsCli } from '../src/modules/media/channels/xhs/cli.ts'
import {
  classifyOutput,
  containsSecretMaterial,
  evidenceFromNote,
  extractJson,
  notesFromSearch,
  publishArgs,
} from '../src/modules/media/channels/xhs/notes.ts'
import { publishXhs } from '../src/host/xhs-publish.ts'
import { readWork, saveWork, WorkStore } from '../src/host/store.ts'
import { createBlock, newWork } from '../src/shared/work.ts'

const COOKIE = 'web_session=SECRETCOOKIE'
const TOKEN = 'TOKHIGH'
const QR = 'QRPAYLOAD'

const searchSample = {
  cookie: COOKIE,
  qrcode: QR,
  results: [
    { id: 'low', title: '少', liked_count: '1', collected_count: '1', comment_count: '1', xsec_token: 'TOKLOW', cookie: COOKIE },
    { id: 'high', title: '多', liked_count: '9', collected_count: '2', comment_count: '4', xsec_token: TOKEN },
    { id: 'mid', title: '中', liked_count: '9', collected_count: '1', comment_count: '8', xsec_token: 'TOKMID' },
    { id: 'plain', title: '没有互动' },
  ],
}

function scriptedCli(script: (args: string[]) => { code: number; stdout: string; stderr?: string }): XhsCli & { calls: string[][] } {
  const calls: string[][] = []
  return {
    calls,
    async probe() { return { installed: true } },
    async run(args) {
      calls.push(args)
      const result = script(args)
      return { code: result.code, stdout: result.stdout, stderr: result.stderr ?? '' }
    },
    start() {
      return { async waitForQr() { return { path: '/tmp/qr.png' } }, stop() {} }
    },
    async install() { return { code: 0, stdout: '', stderr: '' } },
    async readQr() { return 'data:image/png;base64,AAAA' },
  }
}

describe('xiaohongshu adapter', () => {
  it('ranks one page by likes, then collects, then comments and drops secrets from evidence', async () => {
    const notes = notesFromSearch(searchSample)
    expect(notes.map(note => note.id)).toEqual(['high', 'mid', 'low', 'plain'])
    expect(notes[0]).toMatchObject({ likes: 9, collects: 2, comments: 4 })
    const evidence = evidenceFromNote(notes[0], 'evidence1', '2026-11-28T00:00:00.000Z')
    expect(evidence).toEqual({
      id: 'evidence1',
      source: 'https://www.xiaohongshu.com/explore/high',
      capturedAt: '2026-11-28T00:00:00.000Z',
      excerpt: '多',
    })
    expect(containsSecretMaterial(evidence, [COOKIE, TOKEN, QR])).toBe(false)
    const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-xhs-'))
    try {
      const work = newWork('xhs', 'work1', '先量水槽')
      work.blocks = [createBlock('block1', 'paragraph', '原文')]
      await saveWork(dir, { ...work, evidence: [evidence] })
      const text = await readFile(join(dir, 'work1.json'), 'utf8')
      expect(text).not.toContain(COOKIE)
      expect(text).not.toContain(TOKEN)
      expect(text).not.toContain(QR)
      expect(text).not.toContain('xsec_token')
      const stored = await readWork(dir, 'work1')
      expect(stored.blocks).toEqual([{ id: 'block1', kind: 'paragraph', revision: 1, text: '原文' }])
      await expect(saveWork(dir, { ...stored, xsec_token: TOKEN })).rejects.toThrow(/secret field/)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('keeps CLI order when a page has no engagement fields', () => {
    const notes = notesFromSearch({
      results: [
        { id: 'a', title: '甲' },
        { id: 'b', title: '乙' },
      ],
    })
    expect(notes.map(note => note.id)).toEqual(['a', 'b'])
  })

  it('fills without submitting, then maps confirmed and unconfirmed results', async () => {
    const cli = scriptedCli(args => {
      const submit = args.includes('--auto-publish')
      return {
        code: 0,
        stdout: JSON.stringify({
          status: submit ? 'confirmed' : 'ready',
          cookie: COOKIE,
          title: '标题',
        }),
      }
    })
    const adapter = createXhsAdapter(cli)
    const filled = await adapter.deliver(JSON.stringify({ phase: 'fill', title: '标题', content: '正文', tags: '厨房' }))
    expect(cli.calls[0]).toEqual(['publish', '--title', '标题', '--content', '正文', '--tags', '厨房'])
    expect(filled.publish).toBe('ready')
    expect(JSON.stringify(filled)).not.toContain(COOKIE)
    const submitted = await adapter.deliver(JSON.stringify({ phase: 'submit', title: '标题', content: '正文' }))
    expect(cli.calls[1]).toContain('--auto-publish')
    expect(submitted.publish).toBe('confirmed')

    const unconfirmed = scriptedCli(() => ({
      code: 0,
      stdout: JSON.stringify({ status: 'submitted_unconfirmed', cookie: COOKIE }),
    }))
    const second = await createXhsAdapter(unconfirmed).deliver(JSON.stringify({ phase: 'submit', title: '标题', content: '正文' }))
    expect(second.publish).toBe('submitted_unconfirmed')
    expect(unconfirmed.calls).toHaveLength(1)
    expect(JSON.stringify(second)).not.toContain(COOKIE)
    expect(publishArgs({ phase: 'fill', title: '标题', content: '正文' })).not.toContain('--auto-publish')
  })

  it('stores 待确认 after a fill and 待复核 after an unconfirmed submit, without a second call', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-xhs-publish-'))
    try {
      const store = new WorkStore(dir)
      const created = await store.create('xhs')
      await saveWork(dir, {
        ...created,
        title: '先量水槽',
        blocks: [
          createBlock('title', 'title', '先量水槽'),
          createBlock('p1', 'paragraph', '先看宽度。'),
        ],
      })
      let calls = 0
      const adapter = {
        async deliver(payload: string) {
          calls += 1
          const request = JSON.parse(payload) as { phase: string }
          expect(request.phase).toBe('fill')
          expect(payload).not.toContain('--auto-publish')
          expect(payload).not.toContain(COOKIE)
          return { status: 'ready', publish: 'ready' as const, title: '先量水槽', body: '先看宽度。' }
        },
        async loginStatus() {
          return { status: 'logged-in', loggedIn: true, nickname: '阿梨' }
        },
      }
      const filled = await publishXhs(store, JSON.stringify({ workId: created.id, phase: 'fill' }), adapter)
      expect(filled.work?.status).toBe('待确认')
      expect(filled.nickname).toBe('阿梨')
      expect(filled.work?.blocks[1]).toMatchObject({ revision: 1, text: '先看宽度。' })
      expect(JSON.stringify(filled.work)).not.toContain(COOKIE)

      calls = 0
      const submitting = {
        async deliver() {
          calls += 1
          return { status: 'submitted_unconfirmed', publish: 'submitted_unconfirmed' as const }
        },
        async loginStatus() { return { status: 'logged-in', loggedIn: true } },
      }
      const review = await publishXhs(store, JSON.stringify({ workId: created.id, phase: 'submit' }), submitting)
      expect(review.work?.status).toBe('待复核')
      expect(calls).toBe(1)
      const again = await publishXhs(store, JSON.stringify({ workId: created.id, phase: 'submit' }), submitting)
      expect(calls).toBe(1)
      expect(again.status).toBe('stopped')
      expect((await readWork(dir, created.id)).status).toBe('待复核')

      const confirmed = await store.create('xhs')
      await saveWork(dir, {
        ...confirmed,
        status: '待确认',
        blocks: [createBlock('title', 'title', '已确认的标题'), createBlock('p1', 'paragraph', '正文')],
      })
      const delivered = await publishXhs(store, JSON.stringify({ workId: confirmed.id, phase: 'submit' }), {
        async deliver() {
          return { status: 'confirmed', publish: 'confirmed' as const }
        },
        async loginStatus() { return { status: 'logged-in', loggedIn: true } },
      })
      expect(delivered.work?.status).toBe('已交付')
      expect((await readWork(dir, confirmed.id)).blocks[0]?.revision).toBe(1)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('collapses CLI errors to four classes and does not echo cookie text', () => {
    const captcha = classifyOutput(
      { code: 1, stdout: `{"status":"failed","message":"captcha","cookie":"${COOKIE}"}`, stderr: `cookie: ${COOKIE}` },
      extractJson(`{"status":"failed","message":"captcha","cookie":"${COOKIE}"}`),
    )
    expect(captcha).toEqual({ failure: 'captcha' })
    expect(JSON.stringify(captcha)).not.toContain(COOKIE)
    expect(classifyOutput({ code: 1, stdout: '', stderr: 'login_required' })?.failure).toBe('logged-out')
    expect(classifyOutput({ code: null, stdout: '', stderr: '', errorCode: 'ENOENT' })?.failure).toBe('not-installed')
    expect(classifyOutput({ code: 1, stdout: '', stderr: 'browser closed' })?.failure).toBe('failed')
  })

  it('reads a QR image and ignores a cookie file', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-qr-'))
    try {
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
      const image = join(dir, 'qr.png')
      const secret = join(dir, 'cookies.json')
      await writeFile(image, png)
      await writeFile(secret, JSON.stringify({ cookie: COOKIE, qrcode: QR }))
      const data = await readQrImage(image)
      expect(data?.startsWith('data:image/png;base64,')).toBe(true)
      expect(await readQrImage(secret)).toBeUndefined()
      expect(data).not.toContain(COOKIE)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
