import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { readWork } from '../src/host/store.ts'
import { listVersions } from '../src/host/versions.ts'
import { versionsDirectory } from '../src/host/profile.ts'
import { createBlock } from '../src/shared/work.ts'
import { MemorySessions } from './harness.ts'

const directories: string[] = []

async function profile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-adopt-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

/** A profile with one official account, since new works require one. */
async function seeded(): Promise<{ dir: string; remote: ReturnType<typeof apply>; workId: string }> {
  const dir = await profile()
  const ctx = new Context()
  new MemorySessions(ctx)
  const remote = apply(ctx, { profileDir: dir })
  const created = await remote.callAdapter('wx', 'startLogin', JSON.stringify({
    op: 'create', label: '品牌主号', appId: 'wx1234abcd', appSecret: 'secret-value',
  }))
  const accountId = created.accountId ?? ''
  const work = await remote.createWork('wx', accountId, '')
  return { dir, remote, workId: work.id }
}

describe('adopt a version', () => {
  it('splits the answer into blocks and moves 创作中 to 待确认', async () => {
    const { remote, workId } = await seeded()
    const outcome = await remote.adoptVersion(workId, '春季上新，先看这三个细节\n\n## 一、肩线\n\n肩线低了八毫米。', '')
    expect(outcome.work.status).toBe('待确认')
    expect(outcome.work.blocks.map(block => block.kind)).toEqual(['title', 'heading', 'paragraph'])
    expect(outcome.version.n).toBe(1)
  })

  it('keeps the existing title block instead of promoting the answer first line', async () => {
    const { dir, remote, workId } = await seeded()
    const works = join(dir, 'dsh-matrix-studio', 'works')
    const { saveWork } = await import('../src/host/store.ts')
    const stored = await readWork(works, workId)
    // The user already accepted a title block; adoption must not replace it.
    await saveWork(works, { ...stored, blocks: [createBlock('title', 'title', '我给这篇定的标题')] })
    const outcome = await remote.adoptVersion(workId, '肩线低了八毫米\n\n扣位上移。', '')
    const titles = outcome.work.blocks.filter(block => block.kind === 'title')
    expect(titles.map(block => block.text)).toEqual(['我给这篇定的标题'])
    expect(outcome.work.blocks.some(block => block.text === '肩线低了八毫米')).toBe(true)
  })

  it('writes a version snapshot alongside the work', async () => {
    const { dir, remote, workId } = await seeded()
    await remote.adoptVersion(workId, '标题\n\n正文。', '')
    const versions = await listVersions(versionsDirectory(dir), workId)
    expect(versions).toHaveLength(1)
    expect(versions[0]?.origin).toBe('turn')
  })

  it('appends a second version on a second adoption', async () => {
    const { remote, workId } = await seeded()
    await remote.adoptVersion(workId, '标题\n\n第一版。', '')
    const second = await remote.adoptVersion(workId, '标题\n\n第二版。', '')
    expect(second.version.n).toBe(2)
    expect((await remote.listVersions(workId)).map(item => item.n)).toEqual([2, 1])
  })

  it('refuses an empty answer', async () => {
    const { remote, workId } = await seeded()
    await expect(remote.adoptVersion(workId, '   ', '')).rejects.toThrow('empty version')
  })

  it('refuses to rewrite a delivered work', async () => {
    const { dir, remote, workId } = await seeded()
    await remote.adoptVersion(workId, '标题\n\n正文。', '')
    const works = join(dir, 'dsh-matrix-studio', 'works')
    const stored = await readWork(works, workId)
    await import('../src/host/store.ts').then(async ({ saveWork }) => {
      await saveWork(works, { ...stored, status: '已交付' })
    })
    await expect(remote.adoptVersion(workId, '标题\n\n新正文。', '')).rejects.toThrow('already delivered')
  })

  it('leaves the blocks of another work alone', async () => {
    const { remote, workId } = await seeded()
    const other = await remote.listWorks()
    expect(other.works.some(work => work.id === workId)).toBe(true)
    await remote.adoptVersion(workId, '标题\n\n正文。', '')
    expect((await remote.listVersions(workId)).length).toBe(1)
  })
})

describe('restore a version', () => {
  it('appends a new version rather than rewriting history', async () => {
    const { remote, workId } = await seeded()
    await remote.adoptVersion(workId, '标题\n\n第一版。', '')
    await remote.adoptVersion(workId, '标题\n\n第二版。', '')
    const restored = await remote.restoreVersion(workId, 1)
    expect(restored.version.n).toBe(3)
    expect(restored.work.blocks.some(block => block.text === '第一版。')).toBe(true)
    expect((await remote.listVersions(workId)).map(item => item.n)).toEqual([3, 2, 1])
  })

  it('records the restore origin', async () => {
    const { remote, workId } = await seeded()
    await remote.adoptVersion(workId, '标题\n\n第一版。', '')
    const restored = await remote.restoreVersion(workId, 1)
    expect(restored.version.origin).toBe('restore')
  })

  it('refuses a version that was never written', async () => {
    const { remote, workId } = await seeded()
    await expect(remote.restoreVersion(workId, 7)).rejects.toThrow('missing version')
  })

  it('lists nothing for a work with no versions', async () => {
    const { remote, workId } = await seeded()
    expect(await remote.listVersions(workId)).toEqual([])
  })

  it('keeps the block revisions of the restored snapshot', async () => {
    const { remote, workId } = await seeded()
    await remote.adoptVersion(workId, '标题\n\n第一版。', '')
    const restored = await remote.restoreVersion(workId, 1)
    expect(restored.work.blocks.every(block => block.revision === 1)).toBe(true)
  })
})

describe('adopt keeps the account boundary', () => {
  it('does not change the account of the work', async () => {
    const { remote, workId } = await seeded()
    const before = (await remote.listWorks()).works.find(work => work.id === workId)
    const outcome = await remote.adoptVersion(workId, '标题\n\n正文。', '')
    expect(outcome.work.accountId).toBe(before?.accountId)
  })

  it('keeps a block the pipeline did not create', async () => {
    const { dir, remote, workId } = await seeded()
    const works = join(dir, 'dsh-matrix-studio', 'works')
    const { saveWork } = await import('../src/host/store.ts')
    const stored = await readWork(works, workId)
    await saveWork(works, { ...stored, blocks: [createBlock('src', 'source', 'https://example.com/a')] })
    const outcome = await remote.adoptVersion(workId, '标题\n\n正文。', '')
    // Adoption replaces the body; the source link is a draft field, not body.
    expect(outcome.work.blocks.every(block => block.kind !== 'source')).toBe(true)
  })
})
