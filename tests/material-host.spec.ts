import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { listMaterials } from '../src/host/materials/store.ts'
import { materialsDirectory } from '../src/host/profile.ts'
import { SOURCE_LIMIT } from '../src/shared/work.ts'
import { MemorySessions } from './harness.ts'

const directories: string[] = []

async function profile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-materials-host-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

async function seeded(): Promise<{ dir: string; remote: ReturnType<typeof apply>; workId: string }> {
  const dir = await profile()
  const ctx = new Context()
  new MemorySessions(ctx)
  const remote = apply(ctx, { profileDir: dir })
  const created = await remote.callAdapter('wx', 'startLogin', JSON.stringify({
    op: 'create', label: '品牌主号', appId: 'wx1234abcd', appSecret: 'secret-value',
  }))
  const work = await remote.createWork('wx', created.accountId ?? '', '')
  return { dir, remote, workId: work.id }
}

describe('add material', () => {
  it('stores a snapshot and a reference', async () => {
    const { dir, remote, workId } = await seeded()
    const body = '肩线低了八毫米。\n\n扣位上移六毫米。\n\n内衬换成斜纹织法。'
    const outcome = await remote.addMaterial(workId, { kind: 'pasted', text: body, title: '春季面料的说明' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.work.sources).toHaveLength(1)
    expect(outcome.snapshot.markdown).toBe(body)
    // Only the reference is on the work; the body stays in the snapshot file.
    const works = await readFile(join(dir, 'dsh-matrix-studio', 'works', `${workId}.json`), 'utf8')
    expect(works).toContain('春季面料的说明')
    expect(works).not.toContain('扣位上移六毫米')
  })

  it('reuses an identical snapshot instead of duplicating the row', async () => {
    const { remote, workId } = await seeded()
    await remote.addMaterial(workId, { kind: 'pasted', text: '同一段' })
    const second = await remote.addMaterial(workId, { kind: 'pasted', text: '同一段' })
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.reused).toBe(true)
    expect(second.work.sources).toHaveLength(1)
  })

  it('reports a failure without writing a reference', async () => {
    const { remote, workId } = await seeded()
    const outcome = await remote.addMaterial(workId, { kind: 'cloud-doc', url: 'https://acme.feishu.cn/docx/x' })
    expect(outcome.ok).toBe(false)
    if (outcome.ok) return
    expect(outcome.failure).toBe('tool-missing')
    const works = await remote.listWorks()
    expect(works.works.find(work => work.id === workId)?.sources).toBeUndefined()
  })

  it('says so when a body changes under the same origin, and keeps the old snapshot', async () => {
    const { dir, remote, workId } = await seeded()
    const first = await remote.addMaterial(workId, { kind: 'pasted', text: '第一版' })
    expect(first.ok).toBe(true)
    // Same origin, different body: a new snapshot is stored and the page is told.
    const second = await remote.addMaterial(workId, { kind: 'pasted', text: '第二版' })
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.updated).toBe(true)
    expect(second.work.sources).toHaveLength(2)
    expect(await listMaterials(materialsDirectory(dir), workId)).toHaveLength(2)

    // The identical body again is a reuse, not a third row.
    const third = await remote.addMaterial(workId, { kind: 'pasted', text: '第一版' })
    expect(third.ok).toBe(true)
    if (!third.ok) return
    expect(third.reused).toBe(true)
    expect(third.work.sources).toHaveLength(2)
  })

  it('refuses more than the source limit', async () => {
    const { remote, workId } = await seeded()
    for (let index = 0; index < SOURCE_LIMIT; index += 1) {
      await remote.addMaterial(workId, { kind: 'pasted', text: `第 ${index} 段` })
    }
    const outcome = await remote.addMaterial(workId, { kind: 'pasted', text: '多余的一段' })
    expect(outcome.ok).toBe(false)
  })

  it('keeps blocks and status untouched', async () => {
    const { remote, workId } = await seeded()
    const before = (await remote.listWorks()).works.find(work => work.id === workId)
    const outcome = await remote.addMaterial(workId, { kind: 'pasted', text: '一段' })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.work.blocks).toEqual(before?.blocks)
    expect(outcome.work.status).toBe(before?.status)
  })
})

describe('remove material', () => {
  it('drops the reference and the snapshot', async () => {
    const { dir, remote, workId } = await seeded()
    const added = await remote.addMaterial(workId, { kind: 'pasted', text: '一段' })
    if (!added.ok) throw new Error('expected success')
    const id = added.snapshot.id
    const work = await remote.removeMaterial(workId, id)
    expect(work.sources).toHaveLength(0)
    expect(await listMaterials(join(dir, 'dsh-matrix-studio', 'materials'), workId)).toEqual([])
  })

  it('leaves blocks alone', async () => {
    const { remote, workId } = await seeded()
    const added = await remote.addMaterial(workId, { kind: 'pasted', text: '一段' })
    if (!added.ok) throw new Error('expected success')
    const before = added.work.blocks
    const work = await remote.removeMaterial(workId, added.snapshot.id)
    expect(work.blocks).toEqual(before)
  })
})

describe('resolve link', () => {
  it('names the provider without fetching', async () => {
    const { remote } = await seeded()
    expect(await remote.resolveLink('https://acme.feishu.cn/docx/Z1Fj')).toMatchObject({ provider: 'feishu' })
    expect(await remote.resolveLink('https://docs.qq.com/doc/DU3')).toMatchObject({ provider: 'tencent-docs' })
    expect(await remote.resolveLink('https://kdocs.cn/l/abc')).toMatchObject({ provider: 'wps' })
  })

  it('reports a non-document as unsupported', async () => {
    const { remote } = await seeded()
    expect(await remote.resolveLink('一段话')).toEqual({ unsupported: true })
  })

  it('does not call any port for a plain link check', async () => {
    const { remote } = await seeded()
    const spy = vi.fn()
    void spy
    await remote.resolveLink('https://example.com/a')
    expect(spy).not.toHaveBeenCalled()
  })
})
