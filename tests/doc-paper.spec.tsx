// @vitest-environment happy-dom
import { act, createRef, type ComponentProps } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DocPaper, type DocPaperHandle } from '../src/shell/doc-paper.tsx'
import { captureRanges, findHighlight, selectRange } from '../src/shell/doc-selection.ts'
import { leaves, leafText, parseHtml } from '../src/shared/doc-sanitize.ts'
import type { Anchor, DocAsset, DocBlock, DocDocument } from '../src/shared/doc.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let mount: HTMLDivElement
let root: Root
const ref = createRef<DocPaperHandle>()
const asset: DocAsset = { assetId: 'a'.repeat(64), sha256: 'a'.repeat(64), mime: 'image/webp', width: 100, height: 80, alt: '湖' }
const props = () => ({
  zh: true, autoFocus: false, readOnly: false, zoom: 100, ranges: [], images: [],
  api: { importDocImage: vi.fn(async () => asset), getDocThumbnail: vi.fn(async () => 'data:image/webp;base64,YQ==') },
  onChange: vi.fn(), onAppend: vi.fn(), onSave: vi.fn(), onUndo: vi.fn(), onRedo: vi.fn(),
})
let callbacks: ReturnType<typeof props>
let doc: DocDocument
function render(extra: Partial<ComponentProps<typeof DocPaper>> = {}) {
  act(() => root.render(<DocPaper ref={ref} document={doc} {...callbacks} {...extra}/>))
  return mount.querySelector<HTMLElement>('[role=textbox]')!
}
function setup(html: string) {
  doc = {
    schemaVersion: 1, workId: 'work', epoch: 1, revision: 2, format: 'html', lang: 'zh', updatedAt: '',
    blocks: parseHtml(html).map((b, i) => ({ ...b, id: `b${i}`, revision: 2, author: 'agent', updatedAt: '' })),
  }
  return render()
}
function select(start: Node, i: number, end: Node, j: number) {
  const range = document.createRange()
  range.setStart(start, i)
  range.setEnd(end, j)
  selectRange(range)
  return range
}
function fire(el: HTMLElement, type: string) {
  act(() => { el.dispatchEvent(new Event(type, { bubbles: true })) })
}
function key(el: HTMLElement, key: string, shiftKey = false) {
  act(() => { el.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, ctrlKey: true, bubbles: true })) })
}
beforeEach(() => {
  mount = document.createElement('div')
  document.body.append(mount)
  root = createRoot(mount)
  callbacks = props()
})
afterEach(() => {
  act(() => root.unmount())
  document.getSelection()?.removeAllRanges()
  mount.remove()
  vi.restoreAllMocks()
})

describe('DocPaper', () => {
  it('keeps the edit node, caret and IDs on local echoes and revision-only changes', () => {
    const paper = setup('<p>one</p><p>two</p>')
    expect(mount.querySelectorAll('[contenteditable=true]')).toHaveLength(1)
    const text = paper.firstElementChild!.firstChild!
    text.nodeValue = 'one!'
    select(text, 4, text, 4)
    fire(paper, 'input')
    const [blocks] = callbacks.onChange.mock.calls[0]
    expect(blocks[0]).toMatchObject({ id: 'b0', revision: 2, author: 'human', leaf: { id: leaves(doc.blocks[0])[0].id } })
    expect(blocks[1]).toBe(doc.blocks[1])
    render({ document: { ...doc, blocks: blocks.map((b: DocBlock) => ({ ...b, revision: 3 })) } })
    expect(paper.firstElementChild!.firstChild).toBe(text)
    expect(document.getSelection()?.anchorOffset).toBe(4)
    act(() => ref.current!.flush())
    expect(callbacks.onChange).toHaveBeenCalledTimes(1)
  })

  it('assigns distinct IDs to cloned paragraphs and never leaves a blank root', () => {
    const paper = setup('<p>A</p>')
    const split = paper.firstElementChild!.cloneNode(true)
    split.textContent = 'B'
    paper.append(split)
    fire(paper, 'input')
    const [blocks] = callbacks.onChange.mock.calls[0]
    expect(blocks[0].id).toBe('b0')
    expect(blocks[1].id).not.toBe('b0')
    expect(blocks[1].leaf.id).not.toBe(blocks[0].leaf.id)
    paper.replaceChildren()
    fire(paper, 'input')
    expect(paper.querySelector('p')).not.toBeNull()
    expect(callbacks.onChange.mock.calls[1][0]).toMatchObject([{ kind: 'paragraph', leaf: { runs: [] } }])
  })

  it('does not submit or flush mid-composition; coalesces the final input', async () => {
    const paper = setup('<p>湖</p>')
    fire(paper, 'compositionstart')
    paper.firstElementChild!.textContent = '湖sh'
    fire(paper, 'input')
    key(paper, 's')
    key(paper, 'Enter')
    act(() => ref.current!.flush())
    expect(callbacks.onChange).not.toHaveBeenCalled()
    expect(callbacks.onSave).not.toHaveBeenCalled()
    expect(callbacks.onAppend).not.toHaveBeenCalled()
    paper.firstElementChild!.textContent = '湖水'
    await act(async () => {
      paper.dispatchEvent(new Event('compositionend', { bubbles: true }))
      paper.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(callbacks.onChange).toHaveBeenCalledTimes(1)
    expect(leafText(callbacks.onChange.mock.calls[0][0][0].leaf)).toBe('湖水')
    key(paper, 's')
    key(paper, 'z')
    key(paper, 'z', true)
    expect(callbacks.onSave).toHaveBeenCalledOnce()
    expect(callbacks.onUndo).toHaveBeenCalledOnce()
    expect(callbacks.onRedo).toHaveBeenCalledOnce()
  })

  it('projects cross-block selections into UTF-16 leaf anchors without changing the document', () => {
    const paper = setup('<p>A<strong>🌊</strong><br>湖 </p><ul><li>水</li><li> </li><li>山</li></ul><table><tr><td>甲</td><td>乙丙</td></tr></table>')
    const first = paper.querySelector('strong')!.firstChild!
    const last = paper.querySelectorAll('td')[1].firstChild!
    const range = select(first, 0, last, 1)
    fire(paper, 'mouseup')
    expect(callbacks.onAppend).not.toHaveBeenCalled()
    const anchors = captureRanges(paper, doc.blocks, range, [], true)
    expect(anchors.map(a => a.quote)).toEqual(['🌊\n湖 ', '水', '山', '甲', '乙'])
    expect(anchors[0]).toMatchObject({ blockId: 'b0', baseRevision: 2, start: 1, end: 6 })
    expect(findHighlight(paper, doc.blocks, anchors[0])?.endOffset).toBe(2)
    expect(findHighlight(paper, doc.blocks, { ...anchors[0], baseRevision: 1 })).toBeUndefined()
    expect(() => captureRanges(paper, doc.blocks, range, anchors, true)).toThrow('已引用')
    key(paper, 'Enter')
    expect(callbacks.onAppend.mock.calls[0][0].map((a: Anchor) => a.quote)).toEqual(anchors.map(a => a.quote))
    expect(callbacks.onChange).not.toHaveBeenCalled()
  })

  it('rejects partial graphemes and overlaps, and keeps long ranges and outside selections', () => {
    const paper = setup(`<p>A🌊BC</p><p>${'x'.repeat(4001)}</p>`)
    const text = paper.firstElementChild!.firstChild!
    const long = paper.lastElementChild!.firstChild!
    expect(() => captureRanges(paper, doc.blocks, select(text, 2, text, 4), [], true)).toThrow('完整字符')
    const refs = captureRanges(paper, doc.blocks, select(text, 1, text, 3), [], true)
    expect(() => captureRanges(paper, doc.blocks, select(text, 1, text, 4), refs, true)).toThrow('重叠')
    expect(captureRanges(paper, doc.blocks, select(long, 0, long, 4001), [], true)[0]?.quote).toHaveLength(4001)
    expect(captureRanges(paper, doc.blocks, select(mount, 0, mount, 1), [], true)).toEqual([])
  })

  it('preserves IDs and selection when switching a heading to a multi-item list', () => {
    const paper = setup('<p>江湖</p><p>山水</p><p>末尾</p>')
    const tail = paper.lastElementChild!
    select(paper.firstChild!.firstChild!, 1, paper.firstChild!.firstChild!, 2)
    const type = mount.querySelector('select')!
    type.value = 'h2'
    fire(type, 'change')
    expect(paper.querySelector('h2')?.textContent).toBe('江湖')
    expect(document.getSelection()?.toString()).toBe('湖')
    select(paper.firstChild!.firstChild!, 1, paper.children[1].firstChild!, 1)
    act(() => mount.querySelector<HTMLButtonElement>('[aria-label="无序列表"]')!.click())
    const [blocks] = callbacks.onChange.mock.calls.at(-1)!
    expect(blocks).toHaveLength(2)
    expect(blocks[0]).toMatchObject({ kind: 'list', id: 'b0', revision: 2,
      items: doc.blocks.slice(0, 2).map(block => ({ id: leaves(block)[0].id })) })
    expect(document.getSelection()?.toString()).toBe('湖山')
    expect(paper.lastElementChild).toBe(tail)
  })

  it('decorates ranges without DOM wrappers and clears affected highlights as soon as typing starts', () => {
    const highlights = new Map<string, Set<Range>>()
    vi.stubGlobal('Highlight', class extends Set<Range> { constructor(...ranges: Range[]) { super(ranges) } })
    vi.stubGlobal('CSS', { ...CSS, highlights })
    try {
      const paper = setup('<p>湖水</p><p>江南</p>')
      const selected = select(paper.firstChild!.firstChild!, 0, paper.lastChild!.firstChild!, 2)
      const ranges = captureRanges(paper, doc.blocks, selected, [], true)
      render({ ranges })
      expect(Array.from(highlights.values())[0].size).toBe(2)
      expect(paper.querySelector('mark')).toBeNull()
      paper.firstElementChild!.textContent = '湖水。'
      fire(paper, 'input')
      render({ ranges, document: { ...doc, blocks: callbacks.onChange.mock.calls[0][0] } })
      expect(Array.from(highlights.values())[0].size).toBe(1)
    } finally { vi.unstubAllGlobals() }
  })

  it('uses original asset metadata when a document is reopened, not the thumbnail dimensions', async () => {
    const paper = setup('<p>湖</p>')
    const getDocAsset = vi.fn(async () => ({ ...asset, width: 4100 }))
    const block: DocBlock = { id: 'photo', revision: 4, author: 'human', updatedAt: '', kind: 'image',
      caption: { id: 'caption', runs: [] }, alt: asset.alt, assetId: asset.assetId }
    render({ document: { ...doc, blocks: [block] }, api: { ...callbacks.api, getDocAsset } })
    const img = paper.querySelector('img')!
    act(() => img.click())
    await act(async () => key(img, 'Enter'))
    expect(getDocAsset).toHaveBeenCalledWith('work', asset.assetId)
    expect(callbacks.onAppend).toHaveBeenCalledWith([], [expect.objectContaining({ blockId: 'photo', width: 4100, baseRevision: 4 })])
  })

  it('imports pasted image files before inserting and appends metadata only on explicit request', async () => {
    const paper = setup('<p>湖光</p>')
    const file = new File(['a'], 'lake.png', { type: 'image/png' })
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: { files: [file] } })
    await act(async () => {
      paper.dispatchEvent(paste)
      await vi.waitFor(() => expect(callbacks.onChange).toHaveBeenCalledOnce())
    })
    expect(paste.defaultPrevented).toBe(true)
    expect(callbacks.api.importDocImage).toHaveBeenCalledWith('work', 'data:image/png;base64,YQ==')
    const [blocks] = callbacks.onChange.mock.calls[0]
    expect(blocks[1]).toMatchObject({ kind: 'image', assetId: asset.assetId, alt: '湖' })
    render({ document: { ...doc, blocks } })
    const img = paper.querySelector('img')!
    act(() => img.click())
    expect(callbacks.onAppend).not.toHaveBeenCalled()
    key(img, 'Enter')
    expect(callbacks.onAppend).toHaveBeenCalledWith([], [expect.objectContaining({ ...asset, blockId: blocks[1].id, ordinal: 1 })])
  })

  it('offers add-to-chat from the selection bar only', () => {
    const paper = setup('<p>江湖</p>')
    expect(mount.querySelector('[aria-label="文档工具"]')!.textContent).not.toContain('追加到对话')
    select(paper.firstChild!.firstChild!, 0, paper.firstChild!.firstChild!, 2)
    fire(paper, 'mouseup')
    expect(mount.querySelector('[aria-label="选区操作"]')?.textContent).toContain('追加到对话')
  })

  it('sanitizes rich paste before insertion and keeps read-only views inert', () => {
    const paper = setup('<p>文</p>')
    const execute = vi.fn()
    Object.defineProperty(document, 'execCommand', { value: execute, configurable: true })
    try {
      const paste = new Event('paste', { bubbles: true, cancelable: true })
      Object.defineProperty(paste, 'clipboardData', { value: {
        files: [], getData: () => '<p onclick="x"><b>安全</b><script>x</script><img src="https://example.org/img"></p>',
      } })
      act(() => { paper.dispatchEvent(paste) })
      expect(execute).toHaveBeenCalledWith('insertHTML', false, '<p><strong>安全</strong></p>')
      render({ readOnly: true })
      key(paper, 'z')
      key(paper, 'b')
      expect(callbacks.onUndo).not.toHaveBeenCalled()
      expect(execute).toHaveBeenCalledOnce()
    } finally { Reflect.deleteProperty(document, 'execCommand') }
  })

  it('edits a kept fragment in place without storing the editor’s bookkeeping', () => {
    const paper = setup('<dl><dt>词</dt><dd>释</dd></dl><p>后</p>')
    expect(doc.blocks[0]!.kind).toBe('html')
    const fragment = paper.firstElementChild as HTMLElement
    // The view marks the element for its own account; none of that is content.
    expect(fragment.dataset.html).toBe('')
    expect(fragment.getAttribute('title')).toMatch(/修订/)
    // An author edits inside the kept markup, adding an attribute the model has
    // no field for. It survives because the fragment is stored whole.
    fragment.querySelector('dd')!.setAttribute('title', '作者注')
    fire(paper, 'input')
    const [blocks] = callbacks.onChange.mock.calls[0] as [DocBlock[]]
    const stored = blocks[0]!
    expect(stored.kind).toBe('html')
    const html = stored.kind === 'html' ? stored.html : ''
    expect(html).toContain('作者注')
    // The view's own markers must not be mistaken for the author's markup: the
    // revision tooltip in particular looks exactly like a legal `title`.
    expect(html).not.toContain('data-block')
    expect(html).not.toContain('data-html')
    expect(html).not.toMatch(/标题|Revision/)
    expect(blocks[1]).toBe(doc.blocks[1])
  })

  it('refuses to point at a kept fragment instead of reporting an empty selection', async () => {
    const paper = setup('<dl><dt>词</dt><dd>释</dd></dl>')
    const term = paper.querySelector('dt')!.firstChild!
    select(term, 0, term, 1)
    key(paper, 'Enter')
    await act(async () => { await Promise.resolve() })
    // There is no character anchor inside a kept fragment, so saying so is the
    // honest answer; "select something first" would be wrong.
    expect(mount.textContent).toContain('保留的原始 HTML')
    expect(callbacks.onAppend).not.toHaveBeenCalled()
  })

  it('never converts a kept fragment into a paragraph when restyling', () => {
    const paper = setup('<dl><dt>词</dt><dd>释</dd></dl>')
    const term = paper.querySelector('dt')!.firstChild!
    select(term, 0, term, 1)
    const select_ = mount.querySelector('select') as HTMLSelectElement
    act(() => {
      select_.value = 'h1'
      select_.dispatchEvent(new Event('change', { bubbles: true }))
    })
    // Silently turning a definition list into a heading would drop the markup,
    // so the command is a no-op rather than a lossy rewrite.
    expect(callbacks.onChange).not.toHaveBeenCalled()
  })
})
