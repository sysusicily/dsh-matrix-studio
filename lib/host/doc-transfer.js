import { randomUUID } from 'node:crypto';
import { assertWorkId } from '../shared/work.js';
const maxUpload = 4 * Math.ceil(8 * 1024 ** 2 / 3) + 32;
const maxFileUpload = 4 * Math.ceil(20 * 1024 ** 2 / 3) + 64;
/** One profile per remote. Handles are short lived, single use and directional:
 * an upload cannot be redeemed as an attachment or for a different work. */
export class DocTransfer {
    entries = new Map();
    issue(workId, data, requestId, kind = 'image') {
        if (kind === 'image')
            assertWorkId(workId);
        if (this.entries.size >= 12)
            throw Error('too-large');
        const handle = randomUUID();
        const timer = setTimeout(() => this.entries.delete(handle), 60_000).unref();
        this.entries.set(handle, { workId, requestId, data, timer, kind });
        return handle;
    }
    upload(workId, handle, chunk) {
        if (typeof chunk !== 'string' || !chunk || chunk.length > 256 * 1024)
            throw Error('invalid');
        if (!handle) {
            if (!/^data:image\/(?:png|jpeg|webp);base64,/.test(chunk))
                throw Error('invalid');
            return this.issue(workId, chunk, undefined, 'image');
        }
        const entry = this.entries.get(handle);
        if (!entry || entry.kind !== 'image' || entry.workId !== workId || entry.requestId !== undefined)
            throw Error('missing');
        if (entry.data.length + chunk.length > maxUpload)
            throw Error('too-large');
        entry.data += chunk;
        return handle;
    }
    uploadFile(handle, chunk) {
        if (typeof chunk !== 'string' || !chunk || chunk.length > 256 * 1024)
            throw Error('invalid');
        if (!/^[A-Za-z0-9+/=]+$/.test(chunk))
            throw Error('invalid');
        if (!handle) {
            return this.issue('__file__', chunk, undefined, 'file');
        }
        const entry = this.entries.get(handle);
        if (!entry || entry.kind !== 'file' || entry.workId !== '__file__')
            throw Error('missing');
        if (entry.data.length + chunk.length > maxFileUpload)
            throw Error('too-large');
        entry.data += chunk;
        return handle;
    }
    takeFile(handle) {
        const entry = this.entries.get(handle);
        if (!entry || entry.kind !== 'file' || entry.workId !== '__file__')
            throw Error('missing');
        clearTimeout(entry.timer);
        this.entries.delete(handle);
        return new Uint8Array(Buffer.from(entry.data, 'base64'));
    }
    publish(workId, requestId, images) {
        if (!requestId || this.entries.size + images.length > 12)
            throw Error('too-large');
        return images.map(image => ({ ...image, handle: this.issue(workId, image.handle, requestId) }));
    }
    take(workId, handle, requestId) {
        const entry = this.entries.get(handle);
        if (!entry || entry.workId !== workId || entry.requestId !== requestId)
            throw Error('missing');
        clearTimeout(entry.timer);
        this.entries.delete(handle);
        return entry.data;
    }
    cancel(workId, requestId) {
        for (const [key, entry] of this.entries) {
            if (entry.workId === workId && (!requestId || entry.requestId === requestId)) {
                clearTimeout(entry.timer);
                this.entries.delete(key);
            }
        }
    }
}
//# sourceMappingURL=doc-transfer.js.map