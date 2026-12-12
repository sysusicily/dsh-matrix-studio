import { randomUUID } from 'node:crypto'
import { assertWorkId } from '../shared/work.js'

type Transfer = { workId: string; requestId?: string; data: string; timer: NodeJS.Timeout }
const maxUpload = 4 * Math.ceil(8 * 1024 ** 2 / 3) + 32

/** One profile per remote. Handles are short lived, single use and directional:
 * an upload cannot be redeemed as an attachment or for a different work. */
export class DocTransfer {
  private readonly entries = new Map<string, Transfer>()

  private issue(workId: string, data: string, requestId?: string) {
    assertWorkId(workId)
    if (this.entries.size >= 12) throw Error('too-large')
    const handle = randomUUID()
    const timer = setTimeout(() => this.entries.delete(handle), 60_000).unref()
    this.entries.set(handle, { workId, requestId, data, timer })
    return handle
  }

  upload(workId: string, handle: string, chunk: string): string {
    if (typeof chunk !== 'string' || !chunk || chunk.length > 256 * 1024) throw Error('invalid')
    if (!handle) {
      if (!/^data:image\/(?:png|jpeg|webp);base64,/.test(chunk)) throw Error('invalid')
      return this.issue(workId, chunk)
    }
    const entry = this.entries.get(handle)
    if (!entry || entry.workId !== workId || entry.requestId !== undefined) throw Error('missing')
    if (entry.data.length + chunk.length > maxUpload) throw Error('too-large')
    entry.data += chunk
    return handle
  }

  publish(workId: string, requestId: string, images: { refId: string; ordinal: number; handle: string }[]) {
    if (!requestId || this.entries.size + images.length > 12) throw Error('too-large')
    return images.map(image => ({ ...image, handle: this.issue(workId, image.handle, requestId) }))
  }

  take(workId: string, handle: string, requestId?: string) {
    const entry = this.entries.get(handle)
    if (!entry || entry.workId !== workId || entry.requestId !== requestId) throw Error('missing')
    clearTimeout(entry.timer)
    this.entries.delete(handle)
    return entry.data
  }

  cancel(workId: string, requestId?: string) {
    for (const [key, entry] of this.entries) {
      if (entry.workId === workId && (!requestId || entry.requestId === requestId)) {
        clearTimeout(entry.timer)
        this.entries.delete(key)
      }
    }
  }
}
