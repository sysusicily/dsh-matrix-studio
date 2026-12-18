import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { fetchHtmlDocument } from '../src/host/doc-fetch.ts'
import { WorkStore } from '../src/host/store.ts'
import { DOC_BYTES, leafText, leaves } from '../src/shared/doc.ts'
import { hasInteractiveScript, prepareImportedHtml } from '../src/shared/doc-import.ts'

const page = `<!DOCTYPE html><html><head><title> 周报 </title><link rel="stylesheet" href="https://evil.test/a.css"><style>p{color:red}</style><script>bad()</script></head><body><h1>标题</h1><p>正文<img src="https://evil.test/a.png" alt="图"></p><script>nope()</script></body></html>`

describe('prepare imported html', () => {
  it('lifts the title and head styles, and keeps the body', () => {
    const prepared = prepareImportedHtml(page)
    expect(prepared.title).toBe('周报')
    expect(prepared.html).toContain('<style>')
    expect(prepared.html).toContain('<h1>标题</h1>')
    expect(prepared.html).toContain('evil.test/a.png')
    expect(prepared.html).not.toContain('bad()')
    expect(prepared.html).not.toContain('nope()')
    expect(prepared.html).not.toContain('<link')
  })

  it('leaves a fragment untouched and refuses an empty or oversized page', () => {
    expect(prepareImportedHtml('<p>一段</p>')).toEqual({ title: '', html: '<p>一段</p>' })
    expect(() => prepareImportedHtml('<html><body><script>only()</script></body></html>')).toThrow('empty')
    expect(() => prepareImportedHtml(`<p>${'字'.repeat(DOC_BYTES)}</p>`)).toThrow('too-large')
  })
})

describe('fetch an html page', () => {
  it('returns the page when the response is html', async () => {
    const html = '<html><head><title>笔记</title></head><body><p>你好</p></body></html>'
    const fetched = await fetchHtmlDocument('https://example.com/notes', async () => new Response(html, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    }))
    expect(fetched.title).toBe('笔记')
    expect(fetched.html).toBe(html)
  })

  it('refuses a non-page, a failed response, and a body over the limit', async () => {
    await expect(fetchHtmlDocument('file:///tmp/a.html', async () => new Response(''))).rejects.toThrow('invalid')
    await expect(fetchHtmlDocument('https://example.com/a.pdf', async () => new Response('x', {
      headers: { 'content-type': 'application/pdf' },
    }))).rejects.toThrow('invalid')
    await expect(fetchHtmlDocument('https://example.com/missing', async () => new Response('', { status: 404 }))).rejects.toThrow('network')
    await expect(fetchHtmlDocument('https://example.com/big', async () => new Response('x', {
      headers: { 'content-type': 'text/html', 'content-length': String(DOC_BYTES + 1) },
    }))).rejects.toThrow('too-large')
  })
})

describe('import a document work', () => {
  const roots: string[] = []
  afterEach(async () => {
    await Promise.all(roots.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
  })

  it('stores the body as a new html work and retries the same operation', async () => {
    const root = await mkdtemp(join(tmpdir(), 'studio-import-'))
    roots.push(root)
    const docs = new WorkStore(join(root, 'works')).docs
    const opened = await docs.importDocWork('open-1', '周报', page, 'session-open')
    expect(opened.work.sessionId).toBe('session-open')
    expect(opened.work.title).toBe('周报')
    expect(opened.document.blocks.map(block => block.author)).toContain('import')
    const text = opened.document.blocks.flatMap(block => leaves(block).map(leafText)).join('\n')
    expect(text).toContain('标题')
    expect(text).toContain('正文')
    expect(text).not.toContain('nope()')
    expect(JSON.stringify(opened.document.blocks)).not.toContain('evil.test')
    expect((await docs.listDocVersions(opened.work.id))[0]).toMatchObject({ source: 'import', author: 'import' })
    const again = await docs.importDocWork('open-1', '周报', page, 'session-open')
    expect(again.document).toEqual(opened.document)
    await expect(docs.importDocWork('open-1', '另一篇', page, 'session-open')).rejects.toThrow('invalid')
    await expect(docs.importDocWork('open-2', '空', '<html><body></body></html>')).rejects.toThrow('empty')
  })

  it('preserves rawHtml and hidden attributes for interactive HTML pages, clears rawHtml on edit, and restores on version rollback', async () => {
    const root = await mkdtemp(join(tmpdir(), 'studio-import-interactive-'))
    roots.push(root)
    const docs = new WorkStore(join(root, 'works')).docs
    const interactive = `<!DOCTYPE html><html><head><title>核价器</title></head><body>`
      + `<div id="price">—</div><div id="err" hidden>错误提示</div>`
      + `<script>document.getElementById('price').textContent='¥6.05'</script></body></html>`
    expect(hasInteractiveScript(interactive)).toBe(true)
    expect(hasInteractiveScript('<p>纯静态</p>')).toBe(false)

    const opened = await docs.importDocWork('open-interactive', '核价器', interactive, 'session-int')
    expect(opened.document.rawHtml).toBe(interactive)
    expect(JSON.stringify(opened.document.blocks)).toContain('hidden')

    const reloaded = await docs.readDoc(opened.work.id)
    expect(reloaded.rawHtml).toBe(interactive)

    const exported = await docs.exportDoc(opened.work.id, 1)
    expect(exported.html).toBe(interactive)

    const copied = await docs.copyDocWork(opened.work.id, 'session-copy')
    expect((await docs.readDoc(copied.id)).rawHtml).toBe(interactive)

    const firstBlock = reloaded.blocks[0]!
    const edited = await docs.saveDocBlocks(opened.work.id, {
      opId: 'edit-1',
      epoch: reloaded.epoch,
      baseDocRevision: reloaded.revision,
      changes: [{ blockId: firstBlock.id, baseRevision: firstBlock.revision, body: { kind: 'paragraph', leaf: { id: 'leaf-1', runs: [{ text: '手动改写', marks: [] }] } } }],
    })
    expect(edited.status).toBe('accepted')
    const afterEdit = await docs.readDoc(opened.work.id)
    expect(afterEdit.rawHtml).toBeUndefined()
    expect((await docs.exportDoc(opened.work.id, afterEdit.revision)).html).not.toContain('<script>')

    const restored = await docs.restoreDocVersion(opened.work.id, 1, afterEdit.revision, 'restore-1')
    expect(restored.status).toBe('accepted')
    const afterRestore = await docs.readDoc(opened.work.id)
    expect(afterRestore.rawHtml).toBe(interactive)
    expect((await docs.exportDoc(opened.work.id, afterRestore.revision)).html).toBe(interactive)
  })
})
