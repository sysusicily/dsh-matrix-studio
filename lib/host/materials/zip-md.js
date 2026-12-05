/**
 * Pull Markdown out of a zip the Tencent parser returns.
 *
 * The result archive is small and short-lived. A full unzip dependency is more
 * than this needs: local headers with a known size cover the archives that API
 * produces, including deflate.
 */
import { inflateRawSync } from 'node:zlib';
const LOCAL_HEADER = 0x04034b50;
const CENTRAL_HEADER = 0x02014b50;
/** The longest Markdown entry, or undefined when the archive has none. */
export function markdownFromZip(bytes) {
    const view = Buffer.from(bytes);
    let offset = 0;
    let best = '';
    while (offset + 30 <= view.length) {
        const signature = view.readUInt32LE(offset);
        if (signature === CENTRAL_HEADER)
            break;
        if (signature !== LOCAL_HEADER)
            break;
        const method = view.readUInt16LE(offset + 8);
        const compressedSize = view.readUInt32LE(offset + 18);
        const nameLength = view.readUInt16LE(offset + 26);
        const extraLength = view.readUInt16LE(offset + 28);
        const nameStart = offset + 30;
        const dataStart = nameStart + nameLength + extraLength;
        if (dataStart + compressedSize > view.length)
            break;
        const name = view.toString('utf8', nameStart, nameStart + nameLength);
        const compressed = view.subarray(dataStart, dataStart + compressedSize);
        offset = dataStart + compressedSize;
        if (!name.toLowerCase().endsWith('.md') || name.endsWith('/'))
            continue;
        const text = inflateEntry(method, compressed);
        if (text !== undefined && text.trim().length > best.trim().length)
            best = text;
    }
    return best.trim().length > 0 ? best : undefined;
}
function inflateEntry(method, compressed) {
    try {
        if (method === 0)
            return compressed.toString('utf8');
        if (method === 8)
            return inflateRawSync(compressed).toString('utf8');
    }
    catch {
        return undefined;
    }
    return undefined;
}
//# sourceMappingURL=zip-md.js.map