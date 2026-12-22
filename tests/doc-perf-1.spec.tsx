// @vitest-environment happy-dom
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import sharp from 'sharp'
import { DocAssets } from '../src/host/doc-assets.js'
import { WorkStore } from '../src/host/store.js'
import { worksDirectory } from '../src/host/profile.js'
import { cachedDocThumbnail, clearDocThumbnailCache, documentHtml } from '../src/shell/doc-reader.js'
import type { StudioApi } from '../src/shell/api.js'
import type { DocDocument } from '../src/shared/doc.js'

const dirs: string[] = []
afterEach(async () => {
  clearDocThumbnailCache()
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

describe('office-doc-perf-1: asset dedup, thumbnail cache, conditional readDoc, and client caching', () => {
  it('deduplicates raw bytes via importBytes and caches >2048px thumbnails on disk', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-perf1-assets-'))
    dirs.push(dir)
    const assets = new DocAssets(dir)

    const pngBuf = await sharp({
      create: { width: 24, height: 16, channels: 3, background: { r: 24, g: 90, b: 189 } },
    }).png().toBuffer()

    const first = await assets.importBytes(pngBuf, 'image/png')
    const second = await assets.importBytes(pngBuf, 'image/png')
    expect(second).toEqual(first)
    expect(existsSync(join(dir, 'assets', '.raw-index.json'))).toBe(true)

    // Large image (>2048px) generates and caches thumbs/<assetId>.webp
    const bigPng = await sharp({
      create: { width: 2200, height: 100, channels: 3, background: { r: 16, g: 185, b: 129 } },
    }).png().toBuffer()
    const big = await assets.importBytes(bigPng, 'image/png')
    const thumb1 = await assets.url(big.assetId, true)
    const thumbFile = join(dir, 'assets', 'thumbs', `${big.assetId}.webp`)
    expect(existsSync(thumbFile)).toBe(true)
    const thumb2 = await assets.url(big.assetId, true)
    expect(thumb2).toBe(thumb1)
  })

  it('returns { unchanged: true, revision } for readDoc(id, knownRevision) and omits duplicate CommitResult.blocks', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-perf1-store-'))
    dirs.push(dir)
    const store = new WorkStore(worksDirectory(dir))
    const { work, document: v1 } = await store.docs.createDocWork('op-perf1-cond', 'docx', '条件读取测试', 'sess-cond')

    const unchanged = await store.docs.readDoc(work.id, v1.revision)
    expect(unchanged).toEqual({ unchanged: true, revision: v1.revision })

    const edit = await store.docs.applyDocxToolEdit({
      mode: 'document',
      blocks: [{ kind: 'paragraph', text: '更新后的第一段' }],
    }, 'sess-cond')
    expect(edit.ok).toBe(true)

    const updated = await store.docs.readDoc(work.id, v1.revision)
    expect('unchanged' in updated).toBe(false)
    expect((updated as DocDocument).revision).toBe(2)

    const saved = await store.docs.restoreDocVersion(work.id, 1, 2, 'op-restore-check')
    if (saved.status === 'accepted' || saved.status === 'unchanged') {
      expect('blocks' in saved).toBe(false)
      expect(saved.document.blocks.length).toBeGreaterThan(0)
    }
  })

  it('caches thumbnails by assetId and coalesces concurrent fetches in documentHtml', async () => {
    const getDocThumbnail = vi.fn(async (_workId: string, assetId: string) => `data:image/webp;base64,${assetId}`)
    const api = { getDocThumbnail } as unknown as StudioApi
    const doc: DocDocument = {
      schemaVersion: 1,
      workId: 'w-cache',
      format: 'pptx',
      lang: 'zh-CN',
      epoch: 1,
      revision: 1,
      updatedAt: '2026-12-22T00:00:00.000Z',
      blocks: [
        {
          id: 'img-1', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:00.000Z',
          kind: 'image', assetId: 'a'.repeat(64), alt: '图1', caption: { id: 'c1', runs: [] },
        },
        {
          id: 'img-2', revision: 1, author: 'agent', updatedAt: '2026-12-22T00:00:00.000Z',
          kind: 'image', assetId: 'b'.repeat(64), alt: '图2', caption: { id: 'c2', runs: [] },
        },
      ],
    }

    await documentHtml(api, doc, '测试PPT')
    expect(getDocThumbnail).toHaveBeenCalledTimes(2)

    // Subsequent render after a text edit hits client cache with 0 RPCs
    await documentHtml(api, { ...doc, revision: 2 }, '测试PPT')
    expect(getDocThumbnail).toHaveBeenCalledTimes(2)

    // Direct concurrent calls for a new asset coalesce into 1 RPC
    const [u1, u2] = await Promise.all([
      cachedDocThumbnail(api, 'w-cache', 'c'.repeat(64)),
      cachedDocThumbnail(api, 'w-cache', 'c'.repeat(64)),
    ])
    expect(u1).toBe(u2)
    expect(getDocThumbnail).toHaveBeenCalledTimes(3)
  })
})
