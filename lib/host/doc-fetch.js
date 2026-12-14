/**
 * Fetch an HTML page the user pasted, on the host.
 *
 * The browser cannot read another site's page. The bytes stay capped at the
 * document limit, and only an HTML response is returned for import.
 */
import { DOC_BYTES, fits } from '../shared/doc.js';
import { prepareImportedHtml } from '../shared/doc-import.js';
import { WorkStoreError } from '../shared/work.js';
function pageUrl(input) {
    let url;
    try {
        url = new URL(input.trim());
    }
    catch {
        throw new WorkStoreError('invalid');
    }
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.username.length > 0 || url.password.length > 0) {
        throw new WorkStoreError('invalid');
    }
    return url;
}
function mimeOf(header) {
    return (header ?? '').split(';', 1)[0]?.trim().toLowerCase() ?? '';
}
async function readLimited(response, max) {
    const declared = Number(response.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > max)
        throw new WorkStoreError('too-large');
    const reader = response.body?.getReader();
    if (reader === undefined) {
        const text = await response.text();
        if (!fits(text, max))
            throw new WorkStoreError('too-large');
        return text;
    }
    const chunks = [];
    let total = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done)
            break;
        if (value === undefined)
            continue;
        total += value.byteLength;
        if (total > max) {
            await reader.cancel();
            throw new WorkStoreError('too-large');
        }
        chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}
/** Download one HTML page and keep its title. The caller imports `html` as a new work. */
export async function fetchHtmlDocument(input, fetchImpl = fetch) {
    const target = pageUrl(input);
    let response;
    try {
        response = await fetchImpl(target, {
            redirect: 'follow',
            signal: AbortSignal.timeout(20_000),
            headers: { accept: 'text/html,application/xhtml+xml;q=0.9' },
        });
    }
    catch {
        throw new WorkStoreError('network');
    }
    if (response.url.length > 0) {
        const finalUrl = new URL(response.url);
        if (finalUrl.protocol !== 'http:' && finalUrl.protocol !== 'https:')
            throw new WorkStoreError('invalid');
    }
    if (response.status >= 400)
        throw new WorkStoreError('network');
    const mime = mimeOf(response.headers.get('content-type'));
    if (mime.length > 0 && mime !== 'text/html' && mime !== 'application/xhtml+xml')
        throw new WorkStoreError('invalid');
    const html = await readLimited(response, DOC_BYTES);
    const prepared = prepareImportedHtml(html);
    return { html, title: prepared.title };
}
//# sourceMappingURL=doc-fetch.js.map