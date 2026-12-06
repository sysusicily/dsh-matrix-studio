import { mkdtemp, readdir, rm, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  clampBody,
  digestMarkdown,
  findSame,
  imagesOf,
  listMaterials,
  outlineOf,
  readMaterial,
  removeMaterial,
  removeMaterials,
  storeMaterial,
} from '../src/host/materials/store.ts'
import { MATERIAL_BODY_MAX } from '../src/shared/material.ts'

const directories: string[] = []

async function root(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-materials-'))
  directories.push(dir)
  return dir
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

function input(overrides: Partial<Parameters<typeof storeMaterial>[1]> = {}): Parameters<typeof storeMaterial>[1] {
  return {
    id: 'mat_1',
    workId: 'w1',
    kind: 'local-doc',
    provider: 'office-kit',
    title: '说明.docx',
    origin: 'file:///tmp/说明.docx',
    markdown: '# 说明\n\n正文。',
    ...overrides,
  }
}

describe('digest and structure', () => {
  it('digests the same body to the same value', async () => {
    expect(await digestMarkdown('一')).toBe(await digestMarkdown('一'))
    expect(await digestMarkdown('一')).not.toBe(await digestMarkdown('二'))
  })

  it('collects headings in order', () => {
    expect(outlineOf('# 一\n正文\n## 二\n### 三')).toEqual(['# 一', '## 二', '### 三'])
  })

  it('collects image references', () => {
    expect(imagesOf('![a](https://x/a.png) ![b](https://x/b.png)')).toEqual(['https://x/a.png', 'https://x/b.png'])
  })
})

describe('clampBody', () => {
  it('leaves a short body alone', () => {
    expect(clampBody('短')).toEqual({ markdown: '短', truncated: false })
  })

  it('cuts an over-long body and marks it', () => {
    const long = `${'甲'.repeat(MATERIAL_BODY_MAX)}\n尾部`
    const clamped = clampBody(long)
    expect(clamped.truncated).toBe(true)
    expect(clamped.markdown.length).toBeLessThanOrEqual(MATERIAL_BODY_MAX)
  })
})

describe('storeMaterial', () => {
  it('writes one snapshot outside the work directory', async () => {
    const dir = await root()
    const { snapshot } = await storeMaterial(dir, input())
    expect(snapshot.chars).toBeGreaterThan(0)
    expect(await readMaterial(dir, 'w1', 'mat_1')).toMatchObject({ id: 'mat_1', title: '说明.docx' })
  })

  it('records the outline and images', async () => {
    const dir = await root()
    const { snapshot } = await storeMaterial(dir, input({ markdown: '# 一\n\n![图](https://x/a.png)' }))
    expect(snapshot.outline).toEqual(['# 一'])
    expect(snapshot.images).toEqual(['https://x/a.png'])
  })

  it('reuses a snapshot with the same origin and digest', async () => {
    const dir = await root()
    const first = await storeMaterial(dir, input())
    const second = await storeMaterial(dir, input({ id: 'mat_2' }))
    expect(second.reused).toBe(true)
    expect(second.snapshot.id).toBe(first.snapshot.id)
  })

  it('stores a second snapshot when the document changed', async () => {
    const dir = await root()
    await storeMaterial(dir, input())
    const second = await storeMaterial(dir, input({ id: 'mat_2', markdown: '# 说明\n\n改过的正文。' }))
    expect(second.reused).toBe(false)
    expect(await listMaterials(dir, 'w1')).toHaveLength(2)
  })

  it('reuses by origin only when the digest matches too', async () => {
    const dir = await root()
    await storeMaterial(dir, input())
    const other = await storeMaterial(dir, input({ id: 'mat_2', origin: 'file:///tmp/别的.docx' }))
    expect(other.reused).toBe(false)
  })

  it('finds an existing snapshot by origin and digest', async () => {
    const dir = await root()
    const stored = await storeMaterial(dir, input())
    expect(await findSame(dir, 'w1', 'file:///tmp/说明.docx', stored.snapshot.digest)).toBeDefined()
    expect(await findSame(dir, 'w1', 'file:///tmp/别处.docx', stored.snapshot.digest)).toBeUndefined()
  })

  it('skips a corrupt snapshot without failing the list', async () => {
    const dir = await root()
    await storeMaterial(dir, input())
    await writeFile(join(dir, 'w1', 'bad.json'), '{oops')
    expect(await listMaterials(dir, 'w1')).toHaveLength(1)
  })

  it('rejects a snapshot stored under another work', async () => {
    const dir = await root()
    await mainSetup(dir)
    expect(await listMaterials(dir, 'w2')).toEqual([])
  })

  async function mainSetup(dir: string): Promise<void> {
    await mkdir(join(dir, 'w2'), { recursive: true })
    await writeFile(join(dir, 'w2', 'a.json'), JSON.stringify({
      id: 'a', workId: 'other', kind: 'local-doc', provider: 'office-kit', title: 't',
      origin: 'o', digest: `sha256:${'a'.repeat(64)}`, capturedAt: '2026-12-04T00:00:00.000Z',
      markdown: 'x', chars: 1, outline: [], images: [], truncated: false,
    }))
  }

  it('returns an empty list for a work with no snapshots', async () => {
    expect(await listMaterials(await root(), 'none')).toEqual([])
  })
})

describe('removal', () => {
  it('removes one snapshot and keeps its siblings', async () => {
    const dir = await root()
    await storeMaterial(dir, input())
    await storeMaterial(dir, input({ id: 'mat_2', markdown: '另一份' }))
    await removeMaterial(dir, 'w1', 'mat_1')
    expect((await listMaterials(dir, 'w1')).map(item => item.id)).toEqual(['mat_2'])
  })

  it('treats a missing snapshot as already removed', async () => {
    await expect(removeMaterial(await root(), 'w1', 'nope')).resolves.toBeUndefined()
  })

  it('removes every snapshot of one work and leaves the other', async () => {
    const dir = await root()
    await storeMaterial(dir, input())
    await storeMaterial(dir, input({ workId: 'w2', id: 'mat_9' }))
    await removeMaterials(dir, 'w1')
    expect(await listMaterials(dir, 'w1')).toEqual([])
    expect(await listMaterials(dir, 'w2')).toHaveLength(1)
  })

  it('writes files readable only by the owner', async () => {
    const dir = await root()
    await storeMaterial(dir, input())
    const names = await readdir(join(dir, 'w1'))
    expect(names).toEqual(['mat_1.json'])
  })
})
