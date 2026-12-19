// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { docAdapters, docFormats } from '../src/modules/office/channels/doc/adapters.ts'
import { createBlock, newWork, parseWork, validDocTitle, withBlocks, type Work } from '../src/shared/work.ts'
import { StudioMain } from '../src/shell/Studio.tsx'
import { zh, type StudioKey } from '../src/shell/locales.ts'
import type { StudioApi } from '../src/shell/api.ts'
import { readDocView, readStudioView, studioStorage, writeDocView, writeStudioView } from '../src/shell/view-state.ts'

vi.mock('../src/shell/doc-canvas.js', () => ({
  DocCanvas: ({ work, onBack, autoFocus }: { work: Work; onBack: () => void; autoFocus: boolean }) => (
    <button data-focus={autoFocus} onClick={onBack}>{work.title} / 返回</button>
  ),
}))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
let root: Root | undefined
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = undefined
  document.body.replaceChildren()
  studioStorage().clear()
})

const button = (name: string) => [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === name)!
async function click(name: string) {
  await act(async () => { button(name).click() })
}
async function input(selector: string, value: string) {
  const el = document.querySelector<HTMLInputElement>(selector)!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function mount(works: Work[] = [], listWorks = vi.fn(async () => ({ works, errors: [] }))) {
  const api = {
    listWorks,
    listDocFormats: vi.fn(async () => docFormats),
    listDocVersions: vi.fn(async () => [{ updatedAt: '2099-01-02T00:00:00Z' }]),
    renameWork: vi.fn(async (id, title) => newWork('doc', id, title)),
    copyWork: vi.fn(async (_id, sessionId) => ({ ...newWork('doc', 'copy', '副本'), sessionId })),
    deleteWork: vi.fn(async () => {}),
    createSession: vi.fn(async () => 'test-session'),
    createWork: vi.fn(),
    createDocWork: vi.fn(async (_opId, _format, title, sessionId) => ({
      work: { ...newWork('doc', 'new-doc', title), sessionId }, document: { updatedAt: new Date().toISOString() },
    })),
    fetchDocHtml: vi.fn(async () => ({ html: '<p>链接正文</p>', title: '链接标题' })),
    importDocWork: vi.fn(async (_opId, title, _html, sessionId) => ({
      work: { ...newWork('doc', 'opened-doc', title), sessionId }, document: { updatedAt: '2099-03-01T00:00:00Z' },
    })),
    callAdapter: vi.fn(async () => ({})),
  }
  root = createRoot(document.body.appendChild(document.createElement('div')))
  await act(async () => {
    root!.render(<StudioMain t={(key: StudioKey) => zh[key]} {...api as unknown as StudioApi} />)
  })
  const create = document.querySelector('[data-channel="doc"][data-page-tab="create"]')
  if (create?.getAttribute('aria-current') !== 'true') {
    if (document.querySelector('[data-node="office"]')?.getAttribute('aria-expanded') !== 'true') await click('工作台')
    await click('创作')
  }
  return api
}

describe('office document entry', () => {
  it('keeps document metadata separate from media blocks and counts grapheme clusters', () => {
    const work = newWork('doc', 'doc1', '👨‍👩‍👦'.repeat(80))
    expect(parseWork(work)).toEqual(work)
    expect(validDocTitle(work.title + 'a')).toBe(false)
    expect(validDocTitle('\tbad')).toBe(false)
    const blocks = [createBlock('paragraph', 'paragraph', 'not a document')]
    expect(() => parseWork({ ...work, blocks })).toThrow()
    expect(() => withBlocks(work, blocks)).toThrow()
  })

  it('projects only three format descriptors, with html and docx enabled and pptx as stub', async () => {
    const registry = docAdapters({ create: vi.fn(), load: vi.fn(), save: vi.fn() })
    expect(docFormats.map(f => f.id)).toEqual(['html', 'docx', 'pptx'])
    expect(docFormats.filter(f => f.available).map(f => f.id)).toEqual(['html', 'docx'])
    expect(JSON.parse(JSON.stringify(docFormats))).toEqual(docFormats)
    const pptx = docFormats.find(f => f.id === 'pptx')!
    expect(pptx.available).toBe(false)
    expect(zh[pptx.disabledReasonKey as StudioKey]).toContain('后续开放')
    await expect(registry.pptx.load('work')).rejects.toThrow()
  })

  it('restores the document channel and safe layout preferences, not editor content', () => {
    writeStudioView({
      space: { domain: 'office', channel: 'doc', page: 'create' }, openDomains: ['office'],
      openChannels: ['doc'], lastPage: { doc: 'create' }, canvasOpen: true, selectedId: 'doc1',
    })
    writeDocView({ split: 30, zoom: 125, body: 'private' } as ReturnType<typeof readDocView>)
    expect(readStudioView()).toMatchObject({ lastPage: { doc: 'create' }, selectedId: 'doc1', canvasOpen: true })
    expect(readDocView()).toEqual({ split: 30, zoom: 125 })
    writeDocView({ split: 90, zoom: 10 })
    expect(readDocView()).toEqual({ split: 36, zoom: 100 })
  })

  it('cancels without creating a session, then retries the same operation and focuses only a new document', async () => {
    const api = await mount([newWork('doc', 'existing', '标题')])
    expect(document.querySelectorAll('[data-node="doc"] [data-page-tab]')).toHaveLength(1)
    await click('新建文档')
    expect(document.querySelectorAll('dialog input[type=radio]:disabled')).toHaveLength(1)
    expect(document.querySelector('dialog input[type=radio]:checked')?.closest('label')?.dataset.format).toBe('html')
    await click('取消')
    expect(api.createSession).not.toHaveBeenCalled()
    await click('新建文档')
    await input('dialog input:not([type=radio])', '  标题 ')
    api.createDocWork.mockRejectedValueOnce(new Error('retry'))
    await click('创建 HTML')
    expect(document.querySelector('dialog [role=alert]')).toBeTruthy()
    await click('创建 HTML')
    expect(api.createDocWork.mock.calls[1]).toEqual(api.createDocWork.mock.calls[0])
    expect(api.createDocWork).toHaveBeenCalledWith(expect.any(String), 'html', '标题 (2)', 'test-session')
    expect(api.createWork).not.toHaveBeenCalled()
    expect(api.createSession).toHaveBeenCalledTimes(1)
    expect(button('标题 (2) / 返回').dataset.focus).toBe('true')
    expect(document.querySelector('[data-head=workspace]')).toBeNull()
    await click('标题 (2) / 返回')
    expect(document.querySelector('time')?.dateTime).toBe('2099-01-02T00:00:00Z')
    await input('input[type=search]', '(2)')
    const row = document.querySelector<HTMLButtonElement>('.ms-doc-open')!
    await act(async () => { row.click() })
    expect(button('标题 (2) / 返回').dataset.focus).toBe('false')
    await click('标题 (2) / 返回')
    expect(document.querySelectorAll('.ms-doc-open')).toHaveLength(1)
    expect(document.activeElement).toBe(document.querySelector('.ms-doc-open'))
  })

  it('distinguishes list failure from a first visit', async () => {
    const list = vi.fn(async () => ({ works: [], errors: [] })).mockRejectedValueOnce(Error('offline'))
    await mount([], list)
    expect(document.body.textContent).not.toContain(zh.docEmpty)
    await click('重新加载')
    expect(document.body.textContent).toContain(zh.docEmpty)
  })

  it('isolates documents and supports search, rename, duplicate, and confirmed deletion', async () => {
    const api = await mount([newWork('wx', 'other', '微信'), newWork('doc', 'first', '原名')])
    expect(document.querySelectorAll('.ms-doc-open')).toHaveLength(1)
    await input('input[type=search]', '微信')
    expect(document.body.textContent).toContain(zh.docNoResults)
    await click('清空搜索')
    await click('•••')
    await click('重命名')
    await input('.ms-doc-row input', '新名')
    await click('保存')
    expect(api.renameWork).toHaveBeenCalledWith('first', '新名')
    await click('•••')
    await click('复制')
    expect(api.copyWork).toHaveBeenCalledWith('first', 'test-session')
    await click('副本 / 返回')
    await click('•••')
    await click('删除')
    expect(api.deleteWork).not.toHaveBeenCalled()
    await click('确认删除')
    expect(api.deleteWork).toHaveBeenCalledWith('copy')
    expect(document.querySelector('.ms-doc-open')?.textContent).toContain('新名')
  })

  it('does not submit during composition or after Escape and allows offline creation', async () => {
    const api = await mount()
    await click('新建文档')
    const field = document.querySelector('dialog input')!
    await act(async () => {
      field.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      document.querySelector('dialog form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      field.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(api.createSession).not.toHaveBeenCalled()
    expect(document.querySelector('dialog')).toBeNull()
    api.createSession.mockRejectedValueOnce(new Error('unavailable'))
    await click('新建文档')
    await click('创建 HTML')
    expect(api.createSession).toHaveBeenCalledTimes(1)
    expect(api.createDocWork).toHaveBeenCalledWith(expect.any(String), 'html', zh.docUntitled, undefined)
    expect(button('未命名文档 / 返回')).toBeTruthy()
  })

  it('opens a local HTML file or a page link into a new conversation, and leaves PPT for later', async () => {
    const api = await mount()
    const actions = document.querySelector('.dsh-matrix-studio-head-actions')!
    expect(actions.textContent).toContain(zh.docOpen)
    expect(actions.textContent).toContain(zh.docNew)
    await click(zh.docOpen)
    expect(document.querySelectorAll('dialog input[type=radio]:disabled')).toHaveLength(1)
    expect(document.body.textContent).toContain(zh.docOpenWord)
    expect(document.body.textContent).toContain(zh.pptFormatSoon)

    const picker = document.querySelector<HTMLInputElement>('input[type=file]')!
    const office = new File(['nope'], '演示.pptx', { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' })
    await act(async () => {
      Object.defineProperty(picker, 'files', { configurable: true, value: { 0: office, length: 1, item: () => office } })
      picker.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(document.querySelector('dialog [role=alert]')?.textContent).toContain(zh.docOpenType)
    expect(api.createSession).not.toHaveBeenCalled()

    const html = '<!DOCTYPE html><html><head><title>忽略</title><script>bad()</script></head><body><p>正文</p></body></html>'
    const page = new File([html], '周报.html', { type: 'text/html' })
    await act(async () => {
      Object.defineProperty(picker, 'files', { configurable: true, value: { 0: page, length: 1, item: () => page } })
      picker.dispatchEvent(new Event('change', { bubbles: true }))
    })
    const slot = document.querySelector('button.ms-open-file')!
    expect(slot.textContent).toContain('周报.html')
    expect(slot.textContent).toContain(zh.docOpenReplace)
    expect(document.querySelector('label[data-format=html-file] small')?.textContent).toBe(zh.docOpenFileHint)
    api.importDocWork.mockRejectedValueOnce(new Error('retry'))
    await click(zh.docOpenAction)
    expect(document.querySelector('dialog [role=alert]')).toBeTruthy()
    await click(zh.docOpenAction)
    expect(api.importDocWork.mock.calls[1]).toEqual(api.importDocWork.mock.calls[0])
    expect(api.importDocWork).toHaveBeenCalledWith(expect.any(String), '周报', html, 'test-session')
    expect(api.createSession).toHaveBeenCalledTimes(1)
    expect(api.fetchDocHtml).not.toHaveBeenCalled()
    expect(button('周报 / 返回').dataset.focus).toBe('true')
    await click('周报 / 返回')

    await click(zh.docOpen)
    const link = document.querySelector<HTMLInputElement>('label[data-format=html-link] input')!
    await act(async () => { link.click() })
    await input('dialog input:not([type=radio]):not([type=file])', 'https://example.com/notes.html')
    await click(zh.docOpenAction)
    expect(api.fetchDocHtml).toHaveBeenCalledWith('https://example.com/notes.html')
    expect(api.importDocWork).toHaveBeenLastCalledWith(expect.any(String), '链接标题', '<p>链接正文</p>', 'test-session')
    expect(button('链接标题 / 返回')).toBeTruthy()
  })
})
