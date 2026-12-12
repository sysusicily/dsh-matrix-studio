import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { DocAsset } from '../shared/doc.js'

const MiB = 1024 * 1024
const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')
const options = { limitInputPixels: 24_000_000, failOn: 'warning' } as const

// Load the native codec only for documents with images. No file name, client
// MIME header, or EXIF data survives import.
export class DocAssets {
  private readonly dir: string
  constructor(documentDir: string) {
    this.dir = join(documentDir, 'assets')
  }

  private path(id: string) {
    if (!/^[a-f0-9]{64}$/.test(id)) throw new Error('invalid')
    return join(this.dir, `${id}.webp`)
  }

  private async bytes(id: string) {
    const data = await readFile(this.path(id))
    if (digest(data) !== id) throw new Error('invalid')
    return data
  }

  private async put(data: Buffer) {
    const id = digest(data)
    await mkdir(this.dir, { recursive: true })
    const files = (await readdir(this.dir)).filter(name => name.endsWith('.webp'))
    if (files.includes(`${id}.webp`)) return this.read(id)
    let size = data.length
    for (const name of files) size += (await stat(join(this.dir, name))).size
    if (size > 32 * MiB || data.length > 8 * MiB) throw new Error('too-large')
    const temp = join(this.dir, `${randomUUID()}.tmp`)
    try {
      await writeFile(temp, data, { flag: 'wx', flush: true, mode: 0o600 })
      await rename(temp, this.path(id))
    } finally {
      await rm(temp, { force: true })
    }
    return this.read(id)
  }

  async import(dataUrl: string): Promise<DocAsset> {
    if (typeof dataUrl !== 'string') throw new Error('invalid')
    if (dataUrl.length > 4 * Math.ceil(8 * MiB / 3) + 32) throw new Error('too-large')
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
    if (!match) throw new Error('invalid')
    const bytes = Buffer.from(match[2], 'base64')
    if (bytes.length > 8 * MiB) throw new Error('too-large')
    const { default: sharp } = await import('sharp')
    const image = sharp(bytes, options)
    const meta = await image.metadata().catch(() => { throw new Error('invalid') })
    if (meta.format !== match[1] || (meta.pages ?? 1) !== 1) throw new Error('invalid')
    const data = await image.rotate().webp({ quality: 92 }).toBuffer()
    return this.put(data)
  }

  async read(assetId: string): Promise<DocAsset> {
    const { default: sharp } = await import('sharp')
    const { width, height } = await sharp(await this.bytes(assetId), options).metadata()
    return { assetId, sha256: assetId, width, height, mime: 'image/webp', alt: '' }
  }

  async url(assetId: string, thumbnail = false): Promise<string> {
    const data = await this.bytes(assetId)
    if (!thumbnail) return `data:image/webp;base64,${data.toString('base64')}`
    const { default: sharp } = await import('sharp')
    const preview = await sharp(data, options)
      .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }).webp().toBuffer()
    return `data:image/webp;base64,${preview.toString('base64')}`
  }

  async copyTo(assetId: string, target: DocAssets): Promise<void> {
    await target.put(await this.bytes(assetId))
  }
}
