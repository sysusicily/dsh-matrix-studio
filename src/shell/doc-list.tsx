import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { docId, type DocFormat } from '../shared/doc.js'
import { validDocTitle, WORK_TITLE_MAX, type Work } from '../shared/work.js'
import type { StudioApi } from './api.js'
import type { WorkControls } from './Studio.js'
import type { StudioKey } from './locales.js'
import { Glyph } from './glyphs.js'

type Translate = (key: StudioKey) => string
const formatLabels: Record<DocFormat, StudioKey> = {
  html: 'docHtml', docx: 'docWord', pptx: 'docPpt', 'wps-ap': 'docWps',
  'feishu-doc': 'docFeishu', 'tencent-doc': 'docTencent',
}
type Formats = Awaited<ReturnType<StudioApi['listDocFormats']>>

function uniqueTitle(base: string, works: Work[]): string {
  const titles = new Set(works.map(work => work.title))
  if (!titles.has(base)) return base
  const chars = Array.from(new Intl.Segmenter().segment(base), part => part.segment)
  for (let n = 2; ; n++) {
    const suffix = ` (${n})`
    const title = chars.slice(0, WORK_TITLE_MAX - suffix.length).join('') + suffix
    if (!titles.has(title)) return title
  }
}

export function NewDocDialog({ t, api, works, onCancel, onCreated }: {
  t: Translate; api: StudioApi; works: Work[]; onCancel: () => void; onCreated: (work: Work) => void
}): ReactNode {
  const dialog = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')
  const [formats, setFormats] = useState<Formats>()
  const [retry, setRetry] = useState(0)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const sending = useRef(false)
  const composing = useRef(false)
  const attempt = useRef<{ title: string; opId: string; sessionId?: string } | undefined>(undefined)
  const valid = validDocTitle(title)
  const enabled = formats?.some(item => item.id === 'html' && item.available)

  useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    node.querySelector('input')?.focus()
    return () => node.close()
  }, [])

  useEffect(() => {
    let cancelled = false
    void api.listDocFormats().then(items => {
      if (!cancelled) setFormats(items)
    }, () => { if (!cancelled) setFormats([]) })
    return () => { cancelled = true }
  }, [api, retry])

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault()
    if (sending.current || composing.current || !enabled || !valid) return
    sending.current = true
    setBusy(true)
    setFailed(false)
    try {
      const name = uniqueTitle(title.trim() || t('docUntitled'), works)
      // A lost response must not create another conversation or document on retry.
      if (attempt.current?.title !== name) {
        const sessionId = await api.createSession?.().catch(() => undefined)
        attempt.current = { title: name, opId: docId(), sessionId }
      }
      const { opId, sessionId } = attempt.current
      const { work, document } = await api.createDocWork(opId, 'html', name, sessionId)
      onCreated({ ...work, updatedAt: document.updatedAt })
    } catch {
      sending.current = false
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <dialog className="ms-new-doc" ref={dialog} aria-label={t('docNew')}
      onCancel={event => { event.preventDefault(); if (!sending.current) onCancel() }}
      onKeyDown={event => {
        if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
        if (event.key === 'Escape' && !event.nativeEvent.isComposing && !sending.current) {
          event.preventDefault()
          onCancel()
        }
      }}>
      <form onSubmit={submit}>
        <h2>{t('docNew')}</h2>
        <label>{t('docTitle')}
          <input value={title} disabled={busy} aria-invalid={!valid} placeholder={t('docUntitled')}
            onChange={event => { setTitle(event.target.value); setFailed(false) }}
            onCompositionStart={() => { composing.current = true }} onCompositionEnd={() => { composing.current = false }} />
        </label>
        {!valid && <p role="alert">{t('docInvalidTitle')}</p>}
        <fieldset>
          <legend>{t('docFormat')}</legend>
          <div className="ms-doc-formats">
            {formats?.map(item => {
              const active = item.id === 'html' && item.available
              return (
                <label key={item.id} data-format={item.id} data-active={active}>
                  <input type="radio" name="doc-format" checked={active} disabled={!active || busy} readOnly />
                  <span>{t(formatLabels[item.id])}{active && ' ✓'}
                    <small>{t(active ? 'docHtmlHint' : (item.disabledReasonKey || 'docFormatFailed') as StudioKey)}</small>
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
        {formats === undefined ? <p role="status">{t('loading')}</p> : !enabled && (
          <p role="alert">{t('docFormatFailed')}
            <button type="button" onClick={() => { setFormats(undefined); setRetry(n => n + 1) }}>{t('docReload')}</button>
          </p>
        )}
        {failed && <p role="alert">{t('docCreateFailed')}</p>}
        <footer>
          <button type="button" onClick={onCancel} disabled={busy}>{t('cancelEdit')}</button>
          <button type="submit" className="dsh-matrix-studio-primary" disabled={busy || !valid || !enabled}>
            {t(busy ? 'docCreating' : 'docCreate')}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

export function DocList({ t, works, controls, canvas, loading, failed, notice, selectedId, status, onOpen, onCopy, onReload }: {
  t: Translate; works: Work[]; controls: WorkControls; canvas: boolean; loading: boolean; failed: boolean
  notice?: string; selectedId?: string; status: (work: Work) => string
  onOpen: (id: string) => void; onCopy: (id: string) => Promise<void>; onReload: () => void
}): ReactNode {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recent')
  const [menu, setMenu] = useState<string>()
  const [copying, setCopying] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const selected = useRef<HTMLButtonElement>(null)
  const scroll = useRef(0)
  const wasOpen = useRef(canvas)
  useLayoutEffect(() => {
    if (wasOpen.current && !canvas && list.current) {
      list.current.scrollTop = scroll.current
      selected.current?.focus({ preventScroll: true })
    }
    wasOpen.current = canvas
  }, [canvas])
  if (canvas) return null
  const locale = t('channelDoc') === '写文档' ? 'zh-CN' : 'en'
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
  const rows = works.filter(work => work.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title, locale)
      const delta = (Date.parse(a.updatedAt ?? '') || 0) - (Date.parse(b.updatedAt ?? '') || 0)
      return sort === 'recent' ? -delta : delta
    })
  return (
    <section className="dsh-matrix-studio-page ms-doc-list" data-page="create">
      <style>{styles}</style>
      {notice && <p role="alert">{notice}</p>}
      {loading ? <p role="status">{t('loading')}</p> : <>
        {failed && <div role="alert">{t('docLoadFailed')} <button onClick={onReload}>{t('docReload')}</button></div>}
        {works.length === 0 ? !failed && (
          <div className="dsh-matrix-studio-empty">
            <span className="dsh-matrix-studio-empty-mark" aria-hidden="true"><Glyph name="file" size={20} /></span>
            <p className="dsh-matrix-studio-muted">{t('docEmpty')}</p>
          </div>
        ) : <>
          <div className="ms-doc-filters">
            <h2>{t('docList')}</h2>
            <input type="search" aria-label={t('docSearch')} placeholder={t('docSearch')} value={query} onChange={e => setQuery(e.target.value)} />
            <select aria-label={t('docSort')} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="recent">{t('docRecent')}</option>
              <option value="oldest">{t('docOldest')}</option>
              <option value="title">{t('docTitle')}</option>
            </select>
          </div>
          {rows.length === 0 && <div>{t('docNoResults')} <button onClick={() => setQuery('')}>{t('docClear')}</button></div>}
          <div className="ms-doc-rows" ref={list} onScroll={e => { scroll.current = e.currentTarget.scrollTop }}>
            {rows.map(work => (
              <div className="ms-doc-row" key={work.id} data-work-id={work.id}>
                {controls.editingId === work.id ? (
                  <form onSubmit={e => {
                    e.preventDefault()
                    if (validDocTitle(controls.draftTitle)) controls.onSaveTitle()
                  }}>
                    <input autoFocus aria-label={t('docTitle')} value={controls.draftTitle}
                      onKeyDown={e => { if (e.nativeEvent.isComposing && e.key === 'Enter') e.preventDefault() }}
                      onChange={e => controls.onDraftTitle(e.target.value)} />
                    {!validDocTitle(controls.draftTitle) && <span role="alert">{t('docInvalidTitle')}</span>}
                    <button type="submit">{t('saveEdit')}</button>
                    <button type="button" onClick={controls.onCancelEdit}>{t('cancelEdit')}</button>
                  </form>
                ) : <>
                  <button className="ms-doc-open" ref={selectedId === work.id ? selected : undefined}
                    onClick={() => { setMenu(undefined); onOpen(work.id) }}>
                    <strong>{work.title || t('docUntitled')}</strong><span>HTML</span><span>{status(work)}</span>
                    <time dateTime={work.updatedAt}>{work.updatedAt ? date.format(new Date(work.updatedAt)) : '—'}</time>
                  </button>
                  {controls.confirmId === work.id ? <>
                    <button className="dsh-matrix-studio-danger" onClick={() => controls.onConfirmDelete(work.id)}>{t('confirmDelete')}</button>
                    <button onClick={controls.onCancelDelete}>{t('cancelEdit')}</button>
                  </> : (
                    <div className="ms-doc-more" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(undefined) }}
                      onKeyDown={e => { if (e.key === 'Escape') setMenu(undefined) }}>
                      <button aria-expanded={menu === work.id} aria-label={`${t('docMore')} · ${work.title}`}
                        onClick={() => setMenu(menu === work.id ? undefined : work.id)}>•••</button>
                      {menu === work.id && <div>
                        <button onClick={() => { setMenu(undefined); controls.onEdit(work) }}>{t('docRename')}</button>
                        <button disabled={copying} onClick={() => {
                          setMenu(undefined)
                          setCopying(true)
                          void onCopy(work.id).finally(() => setCopying(false))
                        }}>{t('docCopy')}</button>
                        <button onClick={() => { setMenu(undefined); controls.onAskDelete(work) }}>{t('deleteWork')}</button>
                      </div>}
                    </div>
                  )}
                </>}
              </div>
            ))}
          </div>
        </>}
      </>}
    </section>
  )
}

const styles = `
.ms-doc-filters h2,.ms-new-doc h2 { margin:0 auto 0 0; font-size:18px }
.ms-doc-filters,.ms-doc-row,.ms-doc-row form,.ms-new-doc footer { display:flex; align-items:center; gap:8px; flex-wrap:wrap }
.ms-doc-list input,.ms-doc-list select,.ms-new-doc input:not([type=radio]) {
  font:inherit; color:inherit; background:var(--dsw-alias-bg-base); border:1px solid var(--ms-line);
  border-radius:8px; min-width:0; padding:8px 10px; max-width:100%
}
.ms-doc-rows { overflow:auto; min-height:0; padding:3px 3px 80px; container-type:inline-size }
.ms-doc-row { border-bottom:1px solid var(--ms-line); padding:6px 0 }
.dsh-matrix-studio .ms-doc-open { flex:1; min-width:0; display:grid; grid-template-columns:minmax(0,1fr) auto auto auto; gap:16px; text-align:left; padding:12px }
.ms-doc-open strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.ms-doc-open span,.ms-doc-open time,.ms-doc-formats small { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-doc-more { position:relative }
.ms-doc-more > div { position:absolute; right:0; z-index:2; display:flex; white-space:nowrap; padding:4px; background:var(--dsw-alias-bg-base); border-radius:8px; box-shadow:var(--ms-shadow-1); border:1px solid var(--ms-line) }
@container (max-width:540px) {
  .dsh-matrix-studio .ms-doc-open { grid-template-columns:auto auto minmax(0,1fr); gap:6px }
  .ms-doc-open strong { grid-column:1/-1 }
}
.ms-new-doc { width:min(520px,100vw - 32px); max-height:calc(100dvh - 32px); padding:0; border-radius:16px;
  border:1px solid var(--ms-line); color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-1) }
.ms-new-doc::backdrop { background:rgb(0 0 0 / .35) }
.ms-new-doc form { display:grid; padding:22px 22px 0; gap:16px }
.ms-new-doc input:not([type=radio]) { display:block; width:100%; margin-top:6px }
.ms-new-doc fieldset { margin:0; padding:0; border:0; min-width:0 }
.ms-doc-formats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:6px }
.ms-doc-formats label { display:flex; align-items:center; gap:8px; padding:12px 8px; border:1px solid var(--ms-line); border-radius:10px }
.ms-doc-formats label[data-active=true] { border-color:var(--dsw-alias-link); background:var(--ms-accent-soft) }
.ms-doc-formats small { display:block; margin-top:2px }
.ms-new-doc footer { position:sticky; bottom:0; background:var(--dsw-alias-bg-base); justify-content:flex-end; padding:12px 0 20px }
@media(max-width:399px) { .ms-doc-formats { grid-template-columns:1fr } }
`
