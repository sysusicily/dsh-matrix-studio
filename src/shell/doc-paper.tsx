import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { docId, type Anchor, type Body, type DocAsset, type DocBlock, type DocDocument, type ImageRef, type Leaf } from '../shared/doc.js'
import { leaves, leafText, parseHtml, renderBody } from '../shared/doc-sanitize.js'
import type { StudioApi } from './api.js'
import { bookmarkLeaves, captureRanges, findHighlight, paperRange, selectRange } from './doc-selection.js'
import { docPaperStyles } from './styles-doc-paper.js'

interface Props {
  document: DocDocument
  onChange: (blocks: DocBlock[]) => void
  onAppend: (ranges: Anchor[], images: ImageRef[]) => void
  ranges: Anchor[]
  images: ImageRef[]
  api: Pick<StudioApi, 'importDocImage' | 'getDocThumbnail'> & Partial<Pick<StudioApi, 'getDocAsset'>>
  zh: boolean
  zoom: number
  autoFocus: boolean
  onSave: () => void
  onUndo: () => void
  onRedo: () => void
  readOnly: boolean
}

export interface DocPaperHandle {
  focus(): void
  reveal(id: string): void
  flush(): void
}

const emptyLeaf = (): Leaf => ({ id: docId(), runs: [] })
const paragraph = (): Body => ({ kind: 'paragraph', leaf: emptyLeaf() })
function blockOf(body: Body, old?: DocBlock): DocBlock {
  return { ...body, id: old?.id ?? docId(), revision: old?.revision ?? 0, author: 'human', updatedAt: new Date().toISOString() }
}

function sameBody(a: DocBlock, b: DocBlock) {
  if (a.kind !== b.kind) return false
  if (a.kind === 'image' && b.kind === 'image' &&
    (a.assetId !== b.assetId || a.alt !== b.alt || leafText(a.caption) !== leafText(b.caption))) return false
  const other = leaves(b)
  return leaves(a).every((l, i) => l.id === other[i]?.id) && renderBody(a) === renderBody(b)
}

function editableHtml(el: HTMLElement) {
  return el.matches('figure') && el.querySelector('img') ? el.querySelector('figcaption')?.innerHTML ?? '' : el.innerHTML
}

/**
 * Remove the editor's own bookkeeping from a cloned element before it is read.
 *
 * `data-block` / `data-leaf` are view state. The revision tooltip is also this
 * view's, so it is removed only when it matches that exact shape — an author's
 * own `title` is a legal attribute and must survive.
 * @param root - the detached clone about to be parsed.
 */
function stripBookkeeping(root: HTMLElement) {
  const tooltip = /^(?:human|agent|import) · (?:修订|Revision) \d+$/
  for (const el of [root, ...Array.from(root.querySelectorAll('*'))]) {
    if (!(el instanceof HTMLElement)) continue
    el.removeAttribute('data-block')
    el.removeAttribute('data-leaf')
    el.removeAttribute('data-html')
    if (tooltip.test(el.getAttribute('title') ?? '')) el.removeAttribute('title')
  }
}

function leafNodes(el: HTMLElement): HTMLElement[] {
  const selector = el.matches('ol,ul') ? 'li' : el.matches('table') ? 'th,td' : el.matches('figure') ? 'figcaption' : ''
  return selector ? Array.from(el.querySelectorAll(selector)) : [el]
}

function identify(el: HTMLElement, block: DocBlock, zh: boolean) {
  el.dataset.block = block.id
  el.title = `${block.author} · ${zh ? '修订' : 'Revision'} ${block.revision}`
  const nodes = leafNodes(el)
  leaves(block).forEach((leaf, i) => {
    if (nodes[i]) nodes[i].dataset.leaf = leaf.id
  })
}

function createNode(block: DocBlock, zh: boolean) {
  let el: HTMLElement
  if (block.kind === 'image') {
    el = document.createElement('figure')
    const img = document.createElement('img')
    img.alt = block.alt
    img.tabIndex = 0
    img.draggable = false
    img.dataset.asset = block.assetId
    img.setAttribute('aria-label', block.alt || (zh ? '图片' : 'Image'))
    const caption = document.createElement('figcaption')
    const tmp = document.createElement('div')
    tmp.innerHTML = renderBody({ kind: 'paragraph', leaf: block.caption })
    caption.append(...Array.from(tmp.firstElementChild!.childNodes))
    el.append(img, caption)
  } else {
    const tmp = document.createElement('div')
    tmp.innerHTML = renderBody(block)
    el = tmp.firstElementChild as HTMLElement
    if (block.kind === 'html') {
      // A kept fragment is one element the model could not express. It stays
      // whole: no leaf markers, and the block itself carries the edit surface.
      el.dataset.html = ''
    }
  }
  identify(el, block, zh)
  for (const node of leafNodes(el)) {
    if (!node.childNodes.length && !node.matches('hr')) node.append(document.createElement('br'))
  }
  return el
}

// Keep native edits in place. Browser splits may clone data attributes; only
// the first occurrence inherits an old ID. Unchanged siblings bypass parsing.
function readBlocks(root: HTMLElement, previous: DocBlock[], cache: WeakMap<Node, string>, zh: boolean) {
  const byId = new Map(previous.map(b => [b.id, b]))
  const next: DocBlock[] = []
  if (!root.childNodes.length) root.append(createNode(blockOf(paragraph()), zh))
  // Some browsers replace the paragraph wrapper on the first keystroke.
  // Recover its identity only if that ID no longer occurs anywhere else.
  const present = new Set(Array.from(root.children, el => el.getAttribute('data-block')))
  for (const child of Array.from(root.childNodes)) {
    let el: HTMLElement
    if (!(child instanceof HTMLElement) || child.matches('br,strong,b,i,em,u,a,span')) {
      el = document.createElement('p')
      child.replaceWith(el)
      el.append(child)
    } else el = child
    const prior = previous[next.length]
    const inherited = !el.dataset.block && prior && !present.has(prior.id) ? prior.id : undefined
    const old = byId.get(el.dataset.block ?? inherited ?? '')
    if (old) byId.delete(old.id)
    if (old && cache.get(el) === editableHtml(el)) {
      next.push(old)
      continue
    }
    let bodies: Body[]
    if (old?.kind === 'image' && el.querySelector('img')) {
      const html = el.querySelector('figcaption')?.innerHTML ?? ''
      const caption = parseHtml(`<p>${html === '<br>' ? '' : html}</p>`).flatMap(leaves)[0] ?? emptyLeaf()
      bodies = [{ kind: 'image', assetId: old.assetId, alt: old.alt, caption }]
    } else {
      const copy = el.cloneNode(true) as HTMLElement
      for (const node of leafNodes(copy)) {
        if (node.innerHTML === '<br>') node.replaceChildren()
      }
      // The editor writes its own bookkeeping onto the element (block and leaf
      // ids, a revision tooltip). Those are this view's state, not the author's
      // markup, so they must not be stored as content — `title` in particular
      // is a legal author attribute and would otherwise be indistinguishable.
      stripBookkeeping(copy)
      bodies = parseHtml(copy.outerHTML)
    }
    if (!bodies.length) bodies.push(paragraph())
    const nodes = leafNodes(el)
    const available = new Set(old && leaves(old).map(l => l.id))
    for (const [i, body] of bodies.entries()) {
      if (!i && old) leaves(body).forEach((leaf, j) => {
        const id = nodes[j]?.dataset.leaf ?? leaves(old)[j]?.id
        if (id && available.delete(id)) leaf.id = id
      })
      const block = blockOf(body, i ? undefined : old)
      if (!i && old && sameBody(block, old)) {
        next.push(old)
      } else next.push(block)
    }
    if (bodies.length === 1 && !(old?.kind === 'image' && bodies[0].kind !== 'image')) {
      identify(el, next[next.length - 1], zh)
      cache.set(el, editableHtml(el))
    } else {
      el.replaceWith(...next.slice(-bodies.length).map(b => createNode(b, zh)))
    }
  }
  return next
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function safeLink(text: string) {
  try {
    const url = new URL(text)
    if (['https:', 'http:', 'mailto:'].includes(url.protocol)) return url.href
  } catch { /* incomplete URL */ }
}

function topBlock(root: HTMLElement, node?: Node) {
  while (node && node.parentNode !== root) node = node.parentNode ?? undefined
  return node instanceof HTMLElement ? node : undefined
}

function formatBlocks(selected: DocBlock[], tag: string): DocBlock[] {
  const ordered = tag === 'ol'
  if (ordered || tag === 'ul') {
    if (!selected.every(b => b.kind === 'list' && b.ordered === ordered)) {
      return [blockOf({ kind: 'list', ordered, items: selected.flatMap(leaves) }, selected[0])]
    }
    tag = 'p'
  }
  return selected.flatMap(b => leaves(b).map((leaf, i) => {
    const body: Body = tag === 'h1' || tag === 'h2' || tag === 'h3'
      ? { kind: 'heading', level: tag === 'h1' ? 1 : tag === 'h2' ? 2 : 3, leaf }
      : { kind: tag === 'pre' ? 'code' : tag === 'blockquote' ? 'quote' : 'paragraph', leaf }
    const next = blockOf(body, i ? undefined : b)
    return sameBody(b, next) ? b : next
  }))
}

export const DocPaper = React.forwardRef<DocPaperHandle, Props>(function DocPaper(props, ref) {
  const { document: doc, zh, zoom, readOnly, ranges, images, api, autoFocus } = props
  const t = (cn: string, en: string) => zh ? cn : en
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  const blocks = useRef<DocBlock[]>([])
  const cache = useRef(new WeakMap<Node, string>())
  const changed = useRef(new Set<string>())
  const assets = useRef(new Map<string, DocAsset>())
  const key = `${doc.workId}:${doc.epoch}`
  const mountedKey = useRef('')
  const composing = useRef(false)
  const bookmark = useRef<Range | undefined>(undefined)
  const [picture, setPicture] = useState<HTMLImageElement>()
  const pendingPicture = useRef<HTMLImageElement | undefined>(undefined)
  const [preview, setPreview] = useState('')
  const [link, setLink] = useState<{ text: string; href: string }>()
  const [bar, setBar] = useState<React.CSSProperties>()
  const [notice, setNotice] = useState('')
  const [format, setFormat] = useState('p')
  const [marks, setMarks] = useState<Record<string, boolean | 'mixed'>>({})
  const [more, setMore] = useState(false)
  const [compositionEnd, setCompositionEnd] = useState(0)
  const highlightName = `paper-${React.useId().replace(/\W/g, '')}`

  function flush() {
    if (!root.current || composing.current) return false
    if (readOnly) return true
    try {
      const previous = blocks.current
      const next = readBlocks(root.current, previous, cache.current, zh)
      if (next.length === previous.length && next.every((b, i) => b === previous[i])) return true
      const unchanged = new Set(next)
      for (const block of previous) if (!unchanged.has(block)) changed.current.add(block.id)
      blocks.current = next
      props.onChange(next)
      return true
    } catch (error) {
      setNotice(String(error))
      return false
    }
  }

  useImperativeHandle(ref, () => ({
    focus: () => root.current?.focus(),
    flush() {
      if (!composing.current && !flush()) throw new Error('invalid')
    },
    reveal(id) {
      const el = root.current!
      const anchor = ranges.find(a => a.rangeId === id)
      const blockId = anchor?.blockId ?? images.find(i => i.refId === id)?.blockId ?? id
      const nodes = Array.from(el.querySelectorAll<HTMLElement>('[data-block],[data-leaf]'))
      const target = (anchor && nodes.find(node => node.dataset.leaf === anchor.leafId)) ??
        nodes.find(node => node.dataset.block === blockId)
      target?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
      target?.animate?.([{ backgroundColor: '#f7c34b66' }, { backgroundColor: 'transparent' }], 900)
    },
  }))

  useLayoutEffect(() => {
    const el = root.current!
    const reset = mountedKey.current !== key
    if (reset) {
      mountedKey.current = key
      pendingPicture.current = undefined
      composing.current = false
      el.replaceChildren()
      blocks.current = []
      assets.current.clear()
      changed.current.clear()
      bookmark.current = undefined
      setPicture(undefined)
      setPreview('')
      setBar(undefined)
      setLink(undefined)
      setNotice('')
    }
    if (composing.current) return
    const prior = new Map(blocks.current.map(b => [b.id, b]))
    const nodes = new Map(Array.from(el.children, n => [(n as HTMLElement).dataset.block, n as HTMLElement]))
    const next = doc.blocks.length ? doc.blocks : [blocks.current.length === 1 &&
      blocks.current[0].kind === 'paragraph' && !leafText(blocks.current[0].leaf) ? blocks.current[0] : blockOf(paragraph())]
    const keep = new Set(next.map(b => b.id))
    for (const [id, node] of nodes) if (!id || !keep.has(id)) node.remove()
    next.forEach((b, index) => {
      const old = prior.get(b.id)
      if (old?.revision !== b.revision) changed.current.delete(b.id)
      let node = nodes.get(b.id)
      if (!node || !old || (old !== b && !sameBody(old, b))) {
        const replacement = createNode(b, zh)
        node?.replaceWith(replacement)
        node = replacement
        cache.current.set(node, editableHtml(node))
      } else if (old !== b) identify(node, b, zh)
      if (el.children[index] !== node) el.insertBefore(node, el.children[index] ?? null)
      const img = node.querySelector('img')
      if (img && b.kind === 'image' && !img.hasAttribute('src') && !img.dataset.loading) {
        img.dataset.loading = '1'
        api.getDocThumbnail(doc.workId, b.assetId).then(url => {
          if (!img.isConnected || mountedKey.current !== key) return
          if (!/^data:image\/(?:png|jpeg|webp);base64,/i.test(url)) throw new Error(t('无效图片', 'Invalid image'))
          img.src = url
        }).catch(error => { if (img.isConnected) setNotice(String(error)) })
      }
    })
    blocks.current = next
    el.toggleAttribute('data-empty', next.length === 1 && next[0].kind === 'paragraph' && !leafText(next[0].leaf))
    if (reset && autoFocus && !readOnly) {
      el.focus()
      const range = document.createRange()
      range.selectNodeContents(el.firstElementChild!)
      range.collapse(true)
      selectRange(range)
    }
  }, [doc, key, zh, autoFocus, readOnly, api, compositionEnd])

  useLayoutEffect(() => {
    const el = root.current!
    const highlights = ranges.filter(a => !changed.current.has(a.blockId))
      .flatMap(a => findHighlight(el, blocks.current, a) ?? [])
    if (typeof Highlight !== 'undefined' && CSS.highlights) {
      CSS.highlights.set(highlightName, new Highlight(...highlights))
    }
    for (const img of el.querySelectorAll('img')) {
      img.toggleAttribute('data-picked', picture === img)
      img.toggleAttribute('data-attached', images.some(i => i.blockId === img.closest('figure')?.dataset.block &&
        i.assetId === img.dataset.asset && blocks.current.some(b => b.id === i.blockId && b.revision === i.baseRevision)))
    }
    return () => { if (typeof CSS !== 'undefined') CSS.highlights?.delete(highlightName) }
  }, [doc, ranges, images, picture, highlightName, compositionEnd])

  function measure() {
    const el = root.current
    if (!el || composing.current || link) return
    const range = paperRange(el)
    if (range) {
      bookmark.current = range.cloneRange()
      const tag = topBlock(el, range.startContainer)?.localName ?? 'p'
      setFormat(['h1', 'h2', 'h3', 'pre', 'blockquote'].includes(tag) ? tag : 'p')
      setMarks(Object.fromEntries(['bold', 'italic', 'underline'].map(cmd =>
        [cmd, document.queryCommandIndeterm?.(cmd) ? 'mixed' : !!document.queryCommandState?.(cmd)])))
    }
    if (!picture && (!range || range.collapsed)) { setBar(undefined); return }
    const rects = range?.getClientRects?.()
    const rect = picture?.getBoundingClientRect() ?? rects?.[rects.length - 1] ?? range?.getBoundingClientRect?.()
    const bounds = panel.current!.getBoundingClientRect()
    const width = picture ? 300 : 245
    const left = Math.max(4, Math.min(bounds.width - width - 4, (rect?.right ?? 0) - bounds.left - width))
    const y = (rect?.top ?? 0) - bounds.top
    const below = (rect?.bottom ?? 0) - bounds.top + 8
    setBar({ left, top: y > 92 && y <= bounds.height ? y - 48 : below > 44 && below < bounds.height - 44 ? below : 44 })
  }

  useEffect(() => {
    let frame = 0
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    function outside(event: PointerEvent) {
      if (!panel.current?.contains(event.target as Node)) {
        pendingPicture.current = undefined
        setBar(undefined)
        setPicture(undefined)
        setLink(undefined)
        bookmark.current = undefined
      }
    }
    document.addEventListener('selectionchange', schedule)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', schedule)
    if (picture) measure()
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('selectionchange', schedule)
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', schedule)
    }
  }, [picture, link, zoom, key])

  function clearSelection() {
    pendingPicture.current = undefined
    if (root.current && paperRange(root.current)) document.getSelection()?.removeAllRanges()
    bookmark.current = undefined
    setPicture(undefined)
    setBar(undefined)
  }

  function restore() {
    const el = root.current!
    const range = paperRange(el) ?? bookmark.current
    el.focus()
    if (range && el.contains(range.commonAncestorContainer)) selectRange(range)
    return paperRange(el)
  }

  async function append() {
    if (composing.current) return
    if (!flush()) return
    const el = root.current!
    try {
      if (picture) {
        const block = blocks.current.find(b => b.id === picture.closest('figure')?.dataset.block)
        if (block?.kind !== 'image') return
        if (images.some(i => i.blockId === block.id)) throw new Error(t('已引用', 'Already attached'))
        if (images.length >= 4) throw new Error(t('最多引用 4 张图', 'Limit: four images'))
        let asset = assets.current.get(block.assetId)
        if (!asset && api.getDocAsset) {
          if (pendingPicture.current === picture) return
          pendingPicture.current = picture
          try {
            asset = await api.getDocAsset(doc.workId, block.assetId)
            if (pendingPicture.current !== picture || !picture.isConnected || key !== mountedKey.current) return
            assets.current.set(block.assetId, asset)
          } finally {
            if (pendingPicture.current === picture) pendingPicture.current = undefined
          }
        }
        if (!asset) throw new Error(t('无法取得原图信息，请重新导入', 'Original image details unavailable. Reimport the image.'))
        const ordinal = [1, 2, 3, 4].find(n => !images.some(i => i.ordinal === n))!
        clearSelection()
        props.onAppend([], [{ ...asset, ordinal, refId: docId(), blockId: block.id, baseRevision: block.revision }])
      } else {
        const range = paperRange(el) ?? bookmark.current
        const selected = range && captureRanges(el, blocks.current, range, ranges, zh)
        if (!selected?.length) {
          // A kept fragment has no character anchors, so it cannot be pointed at.
          // Saying so is better than the generic "select something first".
          const inside = range && topBlock(el, range.startContainer)
          const block = blocks.current.find(b => b.id === inside?.dataset.block)
          if (block?.kind === 'html') {
            throw new Error(t('这段是保留的原始 HTML，只能整块改写；请让助手重写这一块',
              'This part is kept as raw HTML and can only be rewritten as a whole.'))
          }
        }
        if (!range || !selected?.length) throw new Error(t('请先选择文字或图片', 'Select text or an image first'))
        setNotice(Array.from(el.querySelectorAll('img')).some(img => range.intersectsNode(img))
          ? t('图片需单独点选', 'Select images separately') : '')
        clearSelection()
        props.onAppend(selected, [])
      }
    } catch (error) { setNotice((error as Error).message) }
  }

  async function insertImage(file: File) {
    if (readOnly || composing.current) return
    const after = topBlock(root.current!, (paperRange(root.current!) ?? bookmark.current)?.startContainer)
    try {
      if (!/^image\/(?:png|jpeg|webp)$/.test(file.type) || file.size > 8 * 1024 ** 2) {
        throw new Error(t('请选择不超过 8 MiB 的 PNG、JPEG 或 WebP', 'Choose a PNG, JPEG or WebP up to 8 MiB'))
      }
      const asset = await api.importDocImage(doc.workId, await readImage(file))
      const el = root.current
      if (!el || key !== mountedKey.current || el.contentEditable === 'false' || composing.current) return
      assets.current.set(asset.assetId, asset)
      if (!flush()) return
      const next = [...blocks.current]
      const index = next.findIndex(b => b.id === after?.dataset.block)
      const block = blockOf({ kind: 'image', assetId: asset.assetId, alt: asset.alt, caption: emptyLeaf() })
      next.splice(index < 0 ? next.length : index + 1, 0, block)
      props.onChange(next)
    } catch (error) { if (mountedKey.current === key) setNotice((error as Error).message) }
  }

  function command(cmd: string, value?: string) {
    if (readOnly || composing.current) return
    const range = restore()
    const tag = cmd === 'formatBlock' ? value : cmd === 'insertOrderedList' ? 'ol' : cmd === 'insertUnorderedList' ? 'ul' : undefined
    if (tag && range) {
      if (!flush()) return
      const el = root.current!
      const selected = blocks.current.filter((_, i) => range.intersectsNode(el.children[i]))
      // A block the structured model cannot hold has no leaves to restyle, so
      // converting it would silently drop it. Leave it alone.
      if (!selected.length || selected.some(b => ['table', 'hr', 'image', 'html'].includes(b.kind))) return
      const recover = bookmarkLeaves(el, range)
      const next = formatBlocks(selected, tag)
      if (next.length === selected.length && next.every((block, i) => block === selected[i])) return
      const first = blocks.current.indexOf(selected[0])
      const all = [...blocks.current]
      all.splice(first, selected.length, ...next)
      const nodes = next.map(block => createNode(block, zh))
      for (const node of nodes) cache.current.set(node, editableHtml(node))
      for (const block of selected) changed.current.add(block.id)
      for (let i = 1; i < selected.length; i++) el.children[first + 1].remove()
      el.children[first].replaceWith(...nodes)
      blocks.current = all
      recover()
      props.onChange(all)
    } else {
      document.execCommand?.(cmd, false, value)
      flush()
    }
    setMore(false)
    measure()
  }

  function openLink(anchor?: HTMLAnchorElement) {
    const range = anchor ? document.createRange() : paperRange(root.current!) ?? bookmark.current
    if (!range || composing.current) return
    if (anchor) range.selectNodeContents(anchor)
    bookmark.current = range.cloneRange()
    setBar(undefined)
    setLink({ text: range.toString(), href: anchor?.href ?? '' })
  }

  function applyLink(remove: boolean) {
    const range = bookmark.current
    if (!link || !range || !root.current?.contains(range.commonAncestorContainer) || readOnly) return
    const href = safeLink(link.href)
    if (!remove && !href) return
    setLink(undefined)
    root.current.focus()
    selectRange(range)
    if (remove) command('unlink')
    else if (range.toString() === link.text && link.text) command('createLink', href)
    else {
      const a = document.createElement('a')
      a.href = href!
      a.textContent = link.text || href!
      a.rel = 'noopener noreferrer'
      command('insertHTML', a.outerHTML)
    }
  }

  function paste(event: React.ClipboardEvent) {
    event.preventDefault()
    if (readOnly || composing.current) return
    const data = event.clipboardData
    const file = Array.from(data.files ?? []).find(f => f.type.startsWith('image/'))
    if (file) { void insertImage(file); return }
    try {
      const plain = data.getData('text/plain').replace(/\r\n?/g, '\n')
      const html = data.getData('text/html')
      const top = topBlock(root.current!, paperRange(root.current!)?.startContainer)
      if (!html || top?.matches('pre,table,figure')) {
        command('insertText', plain)
      } else {
        const safe = parseHtml(html).filter(b => b.kind !== 'image').map(b => renderBody(b)).join('')
        if (safe) command('insertHTML', safe)
      }
    } catch (error) { setNotice(String(error)) }
  }

  function keydown(event: React.KeyboardEvent) {
    if (composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return
    const key = event.key.toLowerCase()
    if (key === 'escape') {
      event.preventDefault()
      if (bar || picture || paperRange(root.current!)?.collapsed === false) clearSelection()
      else {
        if (!readOnly && flush()) props.onSave()
        toolbar.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
      }
      return
    }
    if (event.metaKey || event.ctrlKey) {
      const actions: Record<string, () => void> = {
        enter: append, s: () => { if (flush()) props.onSave() },
        z: event.shiftKey ? props.onRedo : props.onUndo, y: props.onRedo,
        b: () => command('bold'), i: () => command('italic'), u: () => command('underline'), k: () => openLink(),
      }
      if (!actions[key]) return
      event.preventDefault()
      if (!readOnly || key === 'enter') actions[key]()
    } else if (event.target instanceof HTMLImageElement && (key === 'enter' || key === ' ')) {
      event.preventDefault()
      setPicture(event.target)
    } else if (key === 'enter' && !readOnly) {
      const top = topBlock(root.current!, paperRange(root.current!)?.startContainer)
      if (event.shiftKey || top?.matches('table,figure,pre')) {
        event.preventDefault()
        command('insertLineBreak')
      }
    }
  }

  const appendButton = <button type="button" onClick={append} title={t('追加到对话', 'Add to chat') + ' (⌘/Ctrl+Enter)'}>
    ＋ {t('追加到对话', 'Add to chat')}</button>
  return <div className="doc-paper" ref={panel}>
    <style>{docPaperStyles + `::highlight(${highlightName}){background-color:#f7bf3d66}`}</style>
    <div className="dp-tools" role="toolbar" aria-label={t('文档工具', 'Document tools')} ref={toolbar}
      onMouseDown={e => { if ((e.target as Element).closest('button')) e.preventDefault() }}>
      <button type="button" disabled={readOnly} title={t('撤销', 'Undo')} onClick={() => { if (flush()) props.onUndo() }}>↶</button>
      <button type="button" disabled={readOnly} title={t('重做', 'Redo')} onClick={() => { if (flush()) props.onRedo() }}>↷</button>
      <div className="dp-formats" data-open={more}>
        <select disabled={readOnly} value={format} aria-label={t('段落样式', 'Block style')}
          onMouseDown={() => { bookmark.current = paperRange(root.current!)?.cloneRange() }}
          onChange={e => command('formatBlock', e.target.value)}>
          <option value="p">{t('正文', 'Paragraph')}</option>
          {['h1', 'h2', 'h3'].map(tag => <option key={tag} value={tag}>{tag.toUpperCase()}</option>)}
          <option value="blockquote">{t('引用', 'Quote')}</option>
          <option value="pre">{t('代码', 'Code')}</option>
        </select>
        {[
          ['bold', t('加粗', 'Bold'), <b>B</b>],
          ['italic', t('斜体', 'Italic'), <i>I</i>],
          ['underline', t('下划线', 'Underline'), <u>U</u>],
          ['insertUnorderedList', t('无序列表', 'Bulleted list'), '• ≡'],
          ['insertOrderedList', t('有序列表', 'Numbered list'), '1. ≡'],
        ].map(([cmd, label, icon]) => <button type="button" key={String(cmd)} title={String(label)}
          aria-label={String(label)} aria-pressed={marks[String(cmd)]} disabled={readOnly}
          onClick={() => command(String(cmd))}>{icon}</button>)}
        <button type="button" disabled={readOnly} onClick={() => openLink()}>{t('链接', 'Link')}</button>
        <button type="button" disabled={readOnly} onClick={() => picker.current?.click()}>{t('图片', 'Image')}</button>
        <input hidden type="file" accept="image/png,image/jpeg,image/webp" ref={picker}
          onChange={event => {
            const file = event.target.files?.[0]
            if (file) void insertImage(file)
            event.target.value = ''
          }}/>
      </div>
      <button type="button" className="dp-more" aria-expanded={more} onClick={() => setMore(!more)}>{t('更多', 'More')}</button>
    </div>
    {notice && <div className="dp-note" role="status">{notice}
      <button type="button" onClick={() => setNotice('')}>×</button></div>}
    <div className="dp-scroll" onScroll={() => { if (bar) measure() }}>
      <div className="dp-body" role="textbox" aria-label={t('文档正文', 'Document body')} aria-multiline
        aria-readonly={readOnly} tabIndex={0} ref={root} contentEditable={!readOnly} suppressContentEditableWarning
        style={{ zoom: zoom > 5 ? zoom / 100 : zoom }} spellCheck={false}
        data-placeholder={t('开始写作，或让助手起草', 'Start writing or ask the assistant for a draft')}
        onCompositionStart={() => { composing.current = true; setBar(undefined) }}
        onCompositionEnd={() => {
          composing.current = false
          queueMicrotask(() => { if (root.current && mountedKey.current === key) { flush(); setCompositionEnd(n => n + 1) } })
        }}
        onInput={flush} onBlur={e => {
          if (!readOnly && !panel.current?.contains(e.relatedTarget) && flush()) props.onSave()
        }} onPaste={paste} onDrop={e => e.preventDefault()}
        onKeyDown={keydown} onKeyUp={measure} onMouseUp={measure} onPointerUp={measure}
        onPointerDown={() => { pendingPicture.current = undefined; setPicture(undefined); setMore(false); setLink(undefined) }}
        onClick={event => {
          const target = event.target as HTMLElement
          if (target instanceof HTMLImageElement) {
            event.preventDefault()
            clearSelection()
            setPicture(target)
          } else if (target.closest('a')) {
            event.preventDefault()
            openLink(target.closest('a')!)
          }
        }}
        onDoubleClick={e => { if (e.target instanceof HTMLImageElement) setPreview(e.target.src) }}/>
    </div>
    {bar && !link && <div className="dp-bar" role="group" aria-label={t('选区操作', 'Selection')} style={bar}
      onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()}
      onKeyDown={e => { if (e.key === 'Escape') clearSelection() }}>
      {appendButton}
      {picture ? <button type="button" onClick={() => setPreview(picture.src)}>{t('查看大图', 'Preview')}</button>
        : <button type="button" onClick={async () => {
          try { await navigator.clipboard.writeText((paperRange(root.current!) ?? bookmark.current)?.toString() ?? '') }
          catch { setNotice(t('复制失败，请用快捷键复制', 'Copy failed. Use the keyboard shortcut.')) }
        }}>{t('复制', 'Copy')}</button>}
      <button type="button" aria-label={t('取消选区', 'Clear selection')} onClick={clearSelection}>×</button>
    </div>}
    {link && <form className="dp-link" onSubmit={event => { event.preventDefault(); applyLink(false) }}
      onKeyDown={e => { if (e.key === 'Escape') { setLink(undefined); restore() } }}>
      <input aria-label={t('显示文字', 'Display text')} value={link.text} readOnly={readOnly}
        onChange={e => setLink({ ...link, text: e.target.value })}/>
      <input autoFocus aria-label={t('链接地址', 'URL')} value={link.href} placeholder="https://" readOnly={readOnly}
        aria-invalid={!safeLink(link.href)} onChange={e => setLink({ ...link, href: e.target.value })}/>
      <button disabled={readOnly || !safeLink(link.href)}>{t('应用', 'Apply')}</button>
      <button type="button" disabled={readOnly} onClick={() => applyLink(true)}>{t('移除', 'Remove')}</button>
      {safeLink(link.href) && <a href={safeLink(link.href)} rel="noopener noreferrer" target="_blank">{t('打开', 'Open')}</a>}
      <button type="button" onClick={() => { setLink(undefined); restore() }}>×</button>
    </form>}
    {preview && <div className="dp-preview" role="dialog" aria-modal="true" aria-label={t('图片预览', 'Image preview')}
      onClick={() => { setPreview(''); picture?.focus() }}
      onKeyDown={e => {
        if (e.key === 'Tab') e.preventDefault()
        if (e.key === 'Escape') { setPreview(''); picture?.focus() }
      }}>
      <img src={preview} alt={picture?.alt ?? ''}/><button type="button" autoFocus aria-label={t('关闭', 'Close')}>×</button>
    </div>}
  </div>
})
