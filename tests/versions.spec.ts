import { mkdtemp, readdir, rm, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  appendVersion,
  digestOf,
  listVersions,
  pinDelivered,
  readVersion,
  removeVersions,
  VERSION_RETAIN,
  VersionStoreError,
} from '../src/host/versions.ts'
import { createBlock } from '../src/shared/work.ts'

const directories: string[] = []

async function tempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-versions-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

const blocks = (...texts: string[]) => texts.map((text, index) => createBlock(`b${index}`, 'paragraph', text))

describe('version store', () => {
  it('appends version 1 and reports it', async () => {
    const root = await tempDir()
    const version = await appendVersion(root, { workId: 'w1', title: '标题', blocks: blocks('一'), origin: 'turn' })
    expect(version.n).toBe(1)
    expect((await listVersions(root, 'w1'))[0]?.n).toBe(1)
  })

  it('increments the number and never reuses one', async () => {
    const root = await tempDir()
    await appendVersion(root, { workId: 'w1', title: '标题', blocks: blocks('一'), origin: 'turn' })
    await appendVersion(root, { workId: 'w1', title: '标题', blocks: blocks('二'), origin: 'turn' })
    const version = await appendVersion(root, { workId: 'w1', title: '标题', blocks: blocks('三'), origin: 'turn' })
    expect(version.n).toBe(3)
  })

  it('reads one version back with its blocks intact', async () => {
    const root = await tempDir()
    await appendVersion(root, { workId: 'w1', title: '标题', blocks: blocks('肩线', '扣位'), origin: 'turn' })
    const found = await readVersion(root, 'w1', 1)
    expect(found?.blocks.map(block => block.text)).toEqual(['肩线', '扣位'])
  })

  it('returns undefined for a version that was never written', async () => {
    const root = await tempDir()
    expect(await readVersion(root, 'w1', 9)).toBeUndefined()
  })

  it('lists newest first', async () => {
    const root = await tempDir()
    await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks('一'), origin: 'turn' })
    await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks('二'), origin: 'turn' })
    expect((await listVersions(root, 'w1')).map(item => item.n)).toEqual([2, 1])
  })

  it('digests the same content to the same value', async () => {
    expect(await digestOf(blocks('一', '二'))).toBe(await digestOf(blocks('一', '二')))
    expect(await digestOf(blocks('一'))).not.toBe(await digestOf(blocks('二')))
  })

  it('keeps at most the retention bound', async () => {
    const root = await tempDir()
    for (let index = 0; index < VERSION_RETAIN + 3; index += 1) {
      await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks(`第${index}版`), origin: 'turn' })
    }
    const listed = await listVersions(root, 'w1')
    expect(listed).toHaveLength(VERSION_RETAIN)
    expect(listed[0]?.n).toBe(VERSION_RETAIN + 3)
    expect(listed.some(item => item.n === 1)).toBe(false)
  })

  it('keeps a delivered version past the bound', async () => {
    const root = await tempDir()
    for (let index = 0; index < VERSION_RETAIN; index += 1) {
      await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks(`第${index}版`), origin: 'turn' })
    }
    await pinDelivered(root, 'w1', 2)
    await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks('新的一版'), origin: 'turn' })
    const listed = await listVersions(root, 'w1')
    expect(listed.some(item => item.n === 2)).toBe(true)
    expect(listed.length).toBeLessThanOrEqual(VERSION_RETAIN + 1)
  })

  it('skips a corrupt snapshot without failing the list', async () => {
    const root = await tempDir()
    await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks('一'), origin: 'turn' })
    await writeFile(join(root, 'w1', '0002.json'), '{not json')
    expect((await listVersions(root, 'w1')).map(item => item.n)).toEqual([1])
  })

  it('rejects a snapshot whose work id does not match', async () => {
    const root = await tempDir()
    await mkdir(join(root, 'w2'), { recursive: true })
    await writeFile(join(root, 'w2', '0001.json'), JSON.stringify({
      version: 1,
      workId: 'other',
      n: 1,
      createdAt: '2026-12-04T00:00:00.000Z',
      origin: 'turn',
      title: 't',
      blocks: [],
      digest: `sha256:${'a'.repeat(64)}`,
    }))
    expect(await listVersions(root, 'w2')).toEqual([])
  })

  it('rejects an invalid block inside a snapshot', async () => {
    const root = await tempDir()
    await mkdir(join(root, 'w1'), { recursive: true })
    await writeFile(join(root, 'w1', '0001.json'), JSON.stringify({
      version: 1,
      workId: 'w1',
      n: 1,
      createdAt: '2026-12-04T00:00:00.000Z',
      origin: 'turn',
      title: 't',
      blocks: [{ id: 'a', kind: 'video', revision: 1, text: 'x' }],
      digest: `sha256:${'a'.repeat(64)}`,
    }))
    expect(await listVersions(root, 'w1')).toEqual([])
    await expect(readVersion(root, 'w1', 1)).resolves.toBeUndefined()
  })

  it('lists nothing for a work with no versions', async () => {
    expect(await listVersions(await tempDir(), 'missing')).toEqual([])
  })

  it('removes every version of one work and leaves others', async () => {
    const root = await tempDir()
    await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks('一'), origin: 'turn' })
    await appendVersion(root, { workId: 'w2', title: 't', blocks: blocks('二'), origin: 'turn' })
    await removeVersions(root, 'w1')
    expect(await listVersions(root, 'w1')).toEqual([])
    expect(await listVersions(root, 'w2')).toHaveLength(1)
  })

  it('records the origin of a restore', async () => {
    const root = await tempDir()
    const version = await appendVersion(root, { workId: 'w1', title: 't', blocks: blocks('一'), origin: 'restore' })
    expect(version.origin).toBe('restore')
  })

  it('exposes a stable error type', () => {
    expect(new VersionStoreError('x').name).toBe('VersionStoreError')
  })
})
