import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { DocAssets, readWebpDimensions, resolveHostSharpBase } from '../src/host/doc-assets.js'

const dirs: string[] = []
afterEach(async () => {
  await Promise.all(dirs.splice(0).map(d => rm(d, { recursive: true, force: true })))
})

describe('DocAssets sharp deduplication and WebP header parsing', () => {
  it('prefers an already-loaded host sharp path over the plugin copy', () => {
    const pluginRoot = '/workspace/plugins/dsh-matrix-studio'
    const pluginSharp = `${pluginRoot}/node_modules/.pnpm/sharp@0.35.6/node_modules/sharp/package.json`
    const hostSharp = '/workspace/deepseek-harness/node_modules/.pnpm/sharp@0.35.5/node_modules/sharp/package.json'
    const hostAddon = '/workspace/deepseek-harness/node_modules/.pnpm/@img+sharp-darwin-arm64@0.35.5/node_modules/@img/sharp-darwin-arm64/index.cjs'

    expect(resolveHostSharpBase([pluginSharp, hostSharp], pluginRoot))
      .toBe('/workspace/deepseek-harness/node_modules/.pnpm/sharp@0.35.5/')
    expect(resolveHostSharpBase([pluginSharp, hostAddon], pluginRoot))
      .toBe('/workspace/deepseek-harness/node_modules/.pnpm')
    expect(resolveHostSharpBase([pluginSharp], pluginRoot)).toBeUndefined()
    expect(resolveHostSharpBase([], pluginRoot)).toBeUndefined()
  })

  it('imports, reads dimensions via pure-JS WebP header, and returns full & thumbnail URLs', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-matrix-studio-assets-'))
    dirs.push(dir)
    const assets = new DocAssets(dir)

    const pngBuf = await sharp({ create: { width: 12, height: 8, channels: 4, background: { r: 24, g: 90, b: 189, alpha: 1 } } }).png().toBuffer()
    const jpgBuf = await sharp({ create: { width: 16, height: 10, channels: 3, background: { r: 210, g: 71, b: 38 } } }).jpeg().toBuffer()
    const webpBuf = await sharp({ create: { width: 20, height: 14, channels: 4, background: { r: 16, g: 185, b: 129, alpha: 1 } } }).webp({ lossless: true }).toBuffer()

    expect(readWebpDimensions(webpBuf)).toEqual({ width: 20, height: 14 })
    expect(readWebpDimensions(pngBuf)).toBeUndefined()

    const a1 = await assets.import(`data:image/png;base64,${pngBuf.toString('base64')}`)
    expect(a1).toMatchObject({ width: 12, height: 8, mime: 'image/webp' })

    const jpgPath = join(dir, 'sample.jpg')
    await writeFile(jpgPath, jpgBuf)
    const a2 = await assets.importFile(jpgPath)
    expect(a2).toMatchObject({ width: 16, height: 10, mime: 'image/webp' })

    const a3 = await assets.import(`data:image/webp;base64,${webpBuf.toString('base64')}`)
    expect(a3).toMatchObject({ width: 20, height: 14, mime: 'image/webp' })

    expect(await assets.read(a1.assetId)).toEqual(a1)
    const fullUrl = await assets.url(a1.assetId, false)
    const thumbUrl = await assets.url(a1.assetId, true)
    expect(fullUrl).toMatch(/^data:image\/webp;base64,/)
    // Small WebP (<= 2048x2048) returns verbatim without native sharp re-encode
    expect(thumbUrl).toBe(fullUrl)
  })

  it('never statically imports sharp in host/src modules (prevents macOS duplicate libvips-cpp dylib)', async () => {
    const srcRoot = fileURLToPath(new URL('../src', import.meta.url))
    const offenders: string[] = []
    async function scan(dir: string): Promise<void> {
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) {
          await scan(full)
          continue
        }
        if (!/\.(?:ts|tsx|mts|cts|js|mjs|cjs)$/.test(entry.name)) continue
        const text = await readFile(full, 'utf8')
        // Match static runtime imports of 'sharp' (excluding `import type`).
        if (/^\s*import\s+(?!type\b)[^;\n]*['"]sharp['"]/m.test(text)) {
          offenders.push(full)
        }
      }
    }
    await scan(srcRoot)
    expect(offenders).toEqual([])
  })
})
