import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../src/host/index.ts'
import { readWork, saveWork } from '../src/host/store.ts'
import { listVersions } from '../src/host/versions.ts'
import { listMaterials } from '../src/host/materials/store.ts'
import { materialsDirectory, versionsDirectory } from '../src/host/profile.ts'
import { createBlock, withReceiptVersion } from '../src/shared/work.ts'
import { MemorySessions } from './harness.ts'

const directories: string[] = []

async function profile(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-pipeline-'))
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

describe('deleting a work', () => {
  it('removes its material snapshots and version directory', async () => {
    const { dir, remote, workId } = await seeded()
    await remote.addMaterial(workId, { kind: 'pasted', text: '一段素材' })
    await remote.adoptVersion(workId, '# 标题\n\n正文。', '')
    const root = join(dir, 'dsh-matrix-studio')
    expect(await readdir(join(root, 'materials'))).toContain(workId)
    expect(await readdir(join(root, 'versions'))).toContain(workId)

    await remote.deleteWork(workId)

    expect(await readdir(join(root, 'materials'))).not.toContain(workId)
    expect(await readdir(join(root, 'versions'))).not.toContain(workId)
  })

  it('keeps another work untouched', async () => {
    const { dir, remote, workId } = await seeded()
    const other = await remote.createWork('wx', (await remote.listWorks()).works[0]?.accountId ?? '', '')
    await remote.addMaterial(workId, { kind: 'pasted', text: '甲的素材' })
    await remote.addMaterial(other.id, { kind: 'pasted', text: '乙的素材' })
    await remote.deleteWork(workId)
    expect(await listMaterials(materialsDirectory(dir), other.id)).toHaveLength(1)
  })
})

describe('copying a delivered work', () => {
  it('copies blocks, brief, and sources into a fresh 创作中 work', async () => {
    const { dir, remote, workId } = await seeded()
    await remote.saveBrief(workId, { topic: '春季上新' })
    await remote.addMaterial(workId, { kind: 'pasted', text: '面料说明' })
    await remote.adoptVersion(workId, '# 标题\n\n正文。', '')

    const copy = await remote.copyWork(workId, '')
    expect(copy.id).not.toBe(workId)
    expect(copy.status).toBe('创作中')
    expect(copy.receipt).toBeUndefined()
    expect(copy.brief?.topic).toBe('春季上新')
    expect(copy.blocks.map(block => block.kind)).toEqual(['title', 'paragraph'])
    expect(copy.sources).toHaveLength(1)
    // The copy has its own snapshot, so deleting either work leaves the other.
    expect(await listMaterials(materialsDirectory(dir), copy.id)).toHaveLength(1)
    const original = await readWork(join(dir, 'dsh-matrix-studio', 'works'), workId)
    expect(original.status).toBe('待确认')
  })

  it('does not carry a delivered receipt', async () => {
    const { dir, remote, workId } = await seeded()
    const works = join(dir, 'dsh-matrix-studio', 'works')
    const stored = await readWork(works, workId)
    await saveWork(works, {
      ...withReceiptVersion(stored, 'draft-1', 1),
      status: '已交付',
      blocks: [createBlock('t', 'title', '标题'), createBlock('p', 'paragraph', '正文。')],
    })
    const copy = await remote.copyWork(workId, '')
    expect(copy.receipt).toBeUndefined()
    expect(copy.status).toBe('创作中')
  })
})

describe('reading one version', () => {
  it('returns the stored blocks without touching the work', async () => {
    const { dir, remote, workId } = await seeded()
    await remote.adoptVersion(workId, '# 第一版\n\n第一段。', '')
    await remote.adoptVersion(workId, '# 第二版\n\n第二段。', '')
    const view = await remote.getVersion(workId, 1)
    expect(view.n).toBe(1)
    expect(view.blocks.some(block => block.text === '第一段。')).toBe(true)
    const stored = await readWork(join(dir, 'dsh-matrix-studio', 'works'), workId)
    expect(stored.blocks.some(block => block.text === '第二段。')).toBe(true)
    expect(stored.blocks.some(block => block.text === '第一段。')).toBe(false)
  })

  it('refuses a version that was never stored', async () => {
    const { remote, workId } = await seeded()
    await expect(remote.getVersion(workId, 9)).rejects.toThrow('missing version')
  })
})

describe('the Office kit reaches the material service', () => {
  it('converts a local document when the host provides a kit', async () => {
    const dir = await profile()
    const source = join(dir, 'brief.docx')
    const converted = join(dir, 'brief.txt')
    const { writeFile } = await import('node:fs/promises')
    await writeFile(source, 'fake docx bytes')
    await writeFile(converted, '# 门店清单\n\n- 陈列')
    const ctx = new Context()
    new MemorySessions(ctx)
    // The kit is looked up at call time, so registering it before the first
    // material fetch is enough.
    ctx.provide('officeKit', {
      convertTo: async () => ({ path: converted }),
    })
    const remote = apply(ctx, { profileDir: dir })
    const created = await remote.callAdapter('wx', 'startLogin', JSON.stringify({
      op: 'create', label: '品牌主号', appId: 'wx1234abcd', appSecret: 'secret-value',
    }))
    const work = await remote.createWork('wx', created.accountId ?? '', '')
    const outcome = await remote.addMaterial(work.id, { kind: 'local-doc', path: source })
    expect(outcome).toMatchObject({ ok: true })
    if (!outcome.ok) return
    expect(outcome.snapshot.provider).toBe('office-kit')
    expect(outcome.snapshot.markdown).toContain('门店清单')
  })
})

describe('the cached tool report', () => {  it('is empty before the first detection, then reads back what was written', async () => {
    const { remote } = await seeded()
    expect(await remote.cachedToolStatus()).toBeUndefined()
    const report = await remote.toolStatus()
    // The report is written after detection; a later read paints the page.
    const cached = await remote.cachedToolStatus()
    expect(cached?.checkedAt).toBe(report.checkedAt)
    expect(cached?.tools.map(tool => tool.id)).toEqual(['office', 'feishu', 'tencent-docs', 'wps'])
    // Status and time only: nothing that could carry a token or a path.
    expect(JSON.stringify(cached)).not.toMatch(/token|secret|appSecret/)
  })
})

describe('the version a delivery points at', () => {
  it('survives pruning past the retention bound', async () => {
    const { dir, remote, workId } = await seeded()
    await remote.adoptVersion(workId, '# 第一版\n\n第一段。', '')
    const works = join(dir, 'dsh-matrix-studio', 'works')
    const stored = await readWork(works, workId)
    // Pretend v1 was delivered, then push the work past the retention bound.
    await saveWork(works, { ...withReceiptVersion(stored, 'draft-1', 1), status: '待确认' })
    for (let round = 0; round < 25; round += 1) {
      await remote.adoptVersion(workId, `# 第 ${round + 2} 版\n\n第 ${round + 2} 段。`, '')
    }
    const listed = await listVersions(versionsDirectory(dir), workId)
    // Twenty newest plus the pinned delivered version.
    expect(listed.length).toBeLessThanOrEqual(21)
    expect(listed.some(item => item.n === 1)).toBe(true)
    expect(listed.some(item => item.n === 2)).toBe(false)
  })
})
