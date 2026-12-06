import { mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { findSecret } from '../src/shared/secret.ts'
import {
  createBlock,
  createPatch,
  newWork,
  withEvidence,
  withTitle,
  WORK_TITLE_MAX,
  type Work,
} from '../src/shared/work.ts'
import { listWorks, readWork, saveWork, WorkStore } from '../src/host/store.ts'
import { ensureSecretStore, SECRET_FILE_MODE, secretStoreRequirement } from '../src/host/secrets.ts'

const directories: string[] = []

async function tempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

function draft(): Work {
  const work = newWork('xhs', 'work1', '水槽')
  work.blocks = [createBlock('block1', 'title', '先量水槽')]
  return work
}

describe('work store', () => {
  it('saves a work for one channel and reads it back with the same revisions', async () => {
    const dir = await tempDir()
    const work = draft()
    await saveWork(dir, work)
    const loaded = await readWork(dir, work.id)
    expect(loaded.channel).toBe('xhs')
    expect(loaded.status).toBe('创作中')
    expect(loaded.blocks).toEqual([{ id: 'block1', kind: 'title', revision: 1, text: '先量水槽' }])
    loaded.blocks[0] = { ...loaded.blocks[0], text: '改过', revision: 9 }
    const again = await readWork(dir, work.id)
    expect(again.blocks[0]).toEqual({ id: 'block1', kind: 'title', revision: 1, text: '先量水槽' })
  })

  it('lists the same works from a new store and isolates a corrupt file', async () => {
    const dir = await tempDir()
    const work = draft()
    await saveWork(dir, work)
    await writeFile(join(dir, 'broken.json'), '{', 'utf8')
    const first = new WorkStore(dir)
    const second = new WorkStore(dir)
    const listed = await second.list()
    expect(listed.works.map(item => item.id)).toEqual([work.id])
    expect(listed.errors.map(item => item.id)).toEqual(['broken'])
    expect(await first.list()).toEqual(listed)
    const names = await readdir(dir)
    expect(names.filter(name => name.startsWith('.'))).toEqual([])
  })

  it('keeps evidence without changing block text or revision, and does not apply a patch', async () => {
    const dir = await tempDir()
    const work = draft()
    const patch = createPatch('block1', 1, '换成别的标题')
    await saveWork(dir, { ...work, patch })
    const store = new WorkStore(dir)
    const saved = await store.addEvidence(work.id, {
      id: 'evidence1',
      source: 'search',
      capturedAt: '2026-11-27T00:00:00.000Z',
      excerpt: '评论里提到宽度',
    })
    expect(saved.evidence).toHaveLength(1)
    expect(saved.blocks).toEqual(work.blocks)
    const loaded = await readWork(dir, work.id)
    expect(loaded.blocks).toEqual(work.blocks)
    expect(loaded).not.toHaveProperty('patch')
    expect(withEvidence(work, saved.evidence[0]).blocks[0].revision).toBe(1)
    expect(patch.replacement).toBe('换成别的标题')
  })

  it('refuses secret, cookie, and QR fields and leaves no file behind', async () => {
    const dir = await tempDir()
    const work = draft()
    const attempts = [
      { ...work, cookie: 'session=abc' },
      { ...work, appSecret: 'hidden' },
      { ...work, qrPayload: 'qr-login-blob' },
      { ...work, blocks: [{ ...work.blocks[0], text: 'AppSecret=abc' }] },
    ]
    for (const attempt of attempts) {
      await expect(saveWork(dir, attempt)).rejects.toThrow(/secret field/)
    }
    expect(await readdir(dir)).toEqual([])
    const benign = {
      ...work,
      evidence: [{
        id: 'evidence1',
        source: 'note',
        capturedAt: '2026-11-27T00:00:00.000Z',
        excerpt: '评论里写了 cookie 配方，还提到要配置 AppSecret',
      }],
    }
    expect(findSecret(benign)).toBeUndefined()
    await saveWork(dir, benign)
    expect((await readWork(dir, work.id)).evidence[0].excerpt).toContain('cookie 配方')
  })

  it('renames a work without changing blocks and deletes only that file', async () => {
    const dir = await tempDir()
    const work = draft()
    work.evidence = [{
      id: 'evidence1',
      source: 'note',
      capturedAt: '2026-11-27T00:00:00.000Z',
      excerpt: '留下的摘录',
    }]
    await saveWork(dir, work)
    const other = newWork('wx', 'work2', '另一篇')
    await saveWork(dir, other)
    const store = new WorkStore(dir)
    const renamed = await store.rename(work.id, '  新标题  ')
    expect(renamed.title).toBe('新标题')
    expect(renamed.status).toBe('创作中')
    expect(renamed.channel).toBe('xhs')
    expect(renamed.blocks).toEqual(work.blocks)
    expect(renamed.evidence).toEqual(work.evidence)
    expect(withTitle(work, '新标题').blocks[0].revision).toBe(1)
    const loaded = await readWork(dir, work.id)
    expect(loaded.title).toBe('新标题')
    expect(loaded.blocks[0].revision).toBe(1)
    await expect(store.rename(work.id, '名'.repeat(WORK_TITLE_MAX + 1))).rejects.toThrow(/invalid title/)
    expect((await readWork(dir, work.id)).title).toBe('新标题')
    await expect(store.remove('../secrets')).rejects.toThrow(/invalid work id/)
    await store.remove(work.id)
    await expect(readWork(dir, work.id)).rejects.toThrow()
    expect((await store.list()).works.map(item => item.id)).toEqual(['work2'])
  })

  it('accepts a matching patch and leaves a stale one unwritten', async () => {
    const dir = await tempDir()
    const work = draft()
    await saveWork(dir, work)
    const store = new WorkStore(dir)
    const accepted = await store.accept(work.id, createPatch('block1', 1, '换成别的标题'))
    expect(accepted.status).toBe('accepted')
    if (accepted.status !== 'accepted') return
    expect(accepted.work.blocks[0]).toEqual({ id: 'block1', kind: 'title', revision: 2, text: '换成别的标题' })
    expect(work.blocks[0]).toEqual({ id: 'block1', kind: 'title', revision: 1, text: '先量水槽' })
    const stale = await store.accept(work.id, createPatch('block1', 1, '更旧的字'))
    expect(stale).toEqual({ status: 'stale' })
    const loaded = await readWork(dir, work.id)
    expect(loaded.blocks[0]).toEqual({ id: 'block1', kind: 'title', revision: 2, text: '换成别的标题' })
    await expect(store.accept(work.id, createPatch('block1', 2, 'AppSecret=abc'))).rejects.toThrow(/secret field/)
    expect((await readWork(dir, work.id)).blocks[0].text).toBe('换成别的标题')
  })

  it('refuses a revision change that does not come from accept, and drops a transcript', async () => {
    const dir = await tempDir()
    const work = draft()
    await saveWork(dir, work)
    await expect(saveWork(dir, {
      ...work,
      blocks: [{ ...work.blocks[0], revision: 9, text: '绕过接受' }],
    })).rejects.toThrow(/revision change requires accept/)
    expect((await readWork(dir, work.id)).blocks[0]).toEqual({
      id: 'block1',
      kind: 'title',
      revision: 1,
      text: '先量水槽',
    })
    await saveWork(dir, {
      ...work,
      blocks: [...work.blocks, createBlock('block2', 'paragraph', '新的一段')],
    })
    expect((await readWork(dir, work.id)).blocks.map(block => block.revision)).toEqual([1, 1])
    await saveWork(dir, {
      ...work,
      blocks: [...work.blocks, createBlock('block2', 'paragraph', '新的一段')],
      sessionId: 'session-1',
      transcript: [{ role: 'user', text: '不该进作品文件' }],
      messages: ['不该进作品文件'],
    })
    const raw = JSON.parse(await readFile(join(dir, `${work.id}.json`), 'utf8')) as Record<string, unknown>
    expect(raw.sessionId).toBe('session-1')
    expect(raw.transcript).toBeUndefined()
    expect(raw.messages).toBeUndefined()
    const store = new WorkStore(dir)
    const accepted = await store.accept(work.id, createPatch('block1', 1, '接受后的字'))
    expect(accepted.status).toBe('accepted')
    if (accepted.status !== 'accepted') return
    expect(accepted.work.blocks[0]).toEqual({ id: 'block1', kind: 'title', revision: 2, text: '接受后的字' })
    expect(accepted.work.blocks[1]).toEqual({ id: 'block2', kind: 'paragraph', revision: 1, text: '新的一段' })
  })
})

describe('secret store', () => {
  it('keeps an empty owner-only file outside the work directory', async () => {
    const profile = await tempDir()
    const requirement = secretStoreRequirement(profile)
    expect(requirement.mode).toBe(SECRET_FILE_MODE)
    expect(requirement.path.endsWith('/dsh-matrix-studio/secrets.json')).toBe(true)
    expect(requirement.path.includes('/dsh-matrix-studio/works/')).toBe(false)
    const created = await ensureSecretStore(profile)
    const info = await stat(created.path)
    expect(info.mode & 0o777).toBe(0o600)
    const text = await readFile(created.path, 'utf8')
    expect(text).toBe('{"version":1}\n')
    expect(findSecret(JSON.parse(text) as unknown)).toBeUndefined()
    await writeFile(created.path, '{"version":1,"keep":true}\n')
    await ensureSecretStore(profile)
    expect(await readFile(created.path, 'utf8')).toContain('"keep":true')
    expect((await stat(created.path)).mode & 0o777).toBe(0o600)
  })
})
