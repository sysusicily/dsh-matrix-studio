/**
 * Creation canvas. The note is a pure rendering of the work's blocks.
 * A patch stays beside its block until the user accepts or rejects it.
 */
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import {
  selectionFor,
  visiblePatches,
  type AcceptOutcome,
  type Selection,
  type TurnResult,
} from '../shared/patch.js'
import { arrangeBlocks } from '../shared/render.js'
import type { Patch, Work } from '../shared/work.js'
import { Glyph } from './glyphs.js'
import { LiveTalk } from './live-talk.js'
import type { MirrorPort } from './mirror-port.js'
import { briefPrompt } from './brief.js'
import { VersionDiff, VersionStrip } from './versions.js'
import { PhonePreview } from './preview.js'
import type { ArticleTheme } from '../shared/article.js'
import type { VersionSummary } from '../shared/version.js'
import type { StudioKey } from './locales.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

interface Line {
  role: 'user' | 'assistant'
  text: string
  selection?: Selection
}

export interface PublishControls {
  account?: string
  notice?: string
  blocked?: 'logged-out' | 'captcha' | 'not-installed'
  onFill: () => void
  onSubmit: () => void
  onOpenConfig: () => void
}

export interface CoverUpload {
  filename: string
  mime: string
  base64: string
}

export interface WxDraftControls {
  available: boolean
  notice?: string
  /** Channel default, shown as the placeholder when this article has no link of its own. */
  defaultSourceUrl?: string
  /** Summary shown before the body; editable here and sent with the write. */
  digest?: string | undefined
  /** The body version the user is about to confirm. Sent with the write. */
  version?: number | undefined
  /** Set when another version appeared after the user last confirmed. */
  staleVersion?: boolean
  /** Draft defaults for this account, so the gate can show and adjust them. */
  author?: string | undefined
  openComment?: boolean | undefined
  fansOnlyComment?: boolean | undefined
  /** Overrides typed at the gate; absent leaves the channel default in force. */
  onSettings?: ((settings: { author: string; openComment: boolean; fansOnlyComment: boolean }) => void) | undefined
  onOpenConfig: () => void
  onWrite: (cover: CoverUpload, sourceUrl: string, confirmedVersion: number | undefined, settings: { author: string; openComment: boolean; fansOnlyComment: boolean; digest: string }) => void
  /** This account has no current style probe. The write stays available. */
  styleUnverified?: boolean
  /** Read the draft that is already in the box. Does not write another. */
  onRecheck?: () => void
}

const DIFFERENCE_KEYS = {
  'missing-bold': 'diffMissingBold',
  'missing-italic': 'diffMissingItalic',
  'missing-link': 'diffMissingLink',
  'missing-style': 'diffMissingStyle',
  'missing-block': 'diffMissingBlock',
  'text-changed': 'diffTextChanged',
  'image-lost': 'diffImageLost',
} as const

/** The sentence after a write: clean, not yet checked, or checked and different. */
export function DraftReceipt({
  t, work, onRecheck,
}: {
  t: Translate
  work: Work
  onRecheck?: () => void
}): ReactNode {
  const fidelity = work.receipt?.fidelity
  if (work.status === '待复核' && fidelity === 'unread') {
    return (
      <div className="dsh-matrix-studio-draft-receipt" data-draft="unread">
        <Glyph name="alert" size={16} />
        <p>{t('draftUnread')}</p>
        {onRecheck !== undefined ? (
          <button type="button" data-action="recheck-draft" onClick={onRecheck}>{t('draftRecheck')}</button>
        ) : null}
      </div>
    )
  }
  if (fidelity === 'mismatch') {
    const codes = work.receipt?.differences ?? []
    return (
      <div className="dsh-matrix-studio-draft-receipt" data-draft="mismatch">
        <p>{t('draftStyleChanged')}</p>
        {codes.length > 0 ? (
          <ul>
            {codes.map(code => (
              <li key={code}>{t(DIFFERENCE_KEYS[code as keyof typeof DIFFERENCE_KEYS] ?? 'diffMissingStyle')}</li>
            ))}
          </ul>
        ) : null}
      </div>
    )
  }
  return (
    <div className="dsh-matrix-studio-draft-receipt" data-draft="done">
      <Glyph name="check" size={16} />
      <p>{t('draftSaved', { id: work.receipt?.draftId ?? '' })}</p>
    </div>
  )
}
export function CreationCanvas({
  t,
  work,
  title,
  actions,
  completeTurn,
  onAccept,
  publish,
  wxDraft,
  mirror,
  buildPrompt,
  versions,
  versionsLoading,
  versionsError,
  currentVersion,
  readingVersion,
  comparingVersion,
  onReadVersion,
  onRestoreVersion,
  onCompareVersion,
  onAdopt,
  onRebuildSession,
  reading,
  diff,
  materialChars,
  materialKey,
  previewTheme,
  linksKept,
  brief,
  startSignal,
  startInstruction,
}: {
  t: Translate
  work: Work
  title: string
  actions: ReactNode
  completeTurn: (workId: string, text: string, selection: Selection | undefined) => Promise<TurnResult>
  onAccept: (patch: Patch) => Promise<AcceptOutcome>
  publish?: PublishControls
  wxDraft?: WxDraftControls
  /** Present only when the host has a session service. Absent keeps the offline form. */
  mirror?: MirrorPort | undefined
  /** Prompt text for one turn, brief first. Absent falls back to the raw instruction. */
  buildPrompt?: ((instruction: string) => string) | undefined
  /** Stored versions, newest first. Empty hides the strip. */
  versions?: readonly VersionSummary[]
  versionsLoading?: boolean
  versionsError?: string | undefined
  /** Body version currently shown. */
  currentVersion?: number | undefined
  /** Version being read when it is not the current one. */
  readingVersion?: number | undefined
  comparingVersion?: number | undefined
  onReadVersion?: ((n: number) => void) | undefined
  onRestoreVersion?: ((n: number) => void) | undefined
  onCompareVersion?: ((n: number | undefined) => void) | undefined
  /** Adopt one assistant answer. Absent hides the control. */
  onAdopt?: ((markdown: string) => void) | undefined
  /** Rebuild a session the work points at but the host no longer has. */
  onRebuildSession?: (() => void) | undefined
  /** Blocks of the version being read, or undefined while the current body is shown. */
  reading?: readonly { id: string; kind: string; revision: number; text: string }[] | undefined
  /** Rows of the two-version comparison, or undefined when not comparing. */
  diff?: readonly { kind: 'same' | 'added' | 'removed'; text: string }[] | undefined
  /** Characters the material adds to this turn; the canvas asks once before the first send. */
  materialChars?: number | undefined
  /** Identifies the current material set, so a change asks again. */
  materialKey?: string | undefined
  /** Theme the draft write will use. The frame scale does not change this. */
  previewTheme?: ArticleTheme
  /** False when this account's probe showed that links do not survive. */
  linksKept?: boolean
  /** The topic card shown above the sheet, in the same column. */
  brief?: ReactNode
  /**
   * Bumped by the topic card's “start writing”. The live column sends the brief
   * on the first value it sees; the offline form prefills the composer.
   */
  startSignal?: number | undefined
  /** Instruction paired with the brief on that first turn. */
  startInstruction?: string | undefined
}): ReactNode {
  const [boundId, setBoundId] = useState(work.id)
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined)
  const [draft, setDraft] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [pending, setPending] = useState<Patch[]>([])
  const [notice, setNotice] = useState<string | undefined>(undefined)
  const [sending, setSending] = useState(false)
  /** Which face the paper shows: the editable draft, or the 375-wide reader frame. */
  const [sheetView, setSheetView] = useState<'draft' | 'preview'>('draft')
  if (work.id !== boundId) {
    setBoundId(work.id)
    setSelectedId(undefined)
    setDraft('')
    setLines([])
    setPending([])
    setNotice(undefined)
    setSheetView('draft')
  }
  // "Start writing" on the topic card: the live column sends on its own, and the
  // offline form puts the same instruction in the composer so the click is never
  // a no-op.
  const seenStart = useRef(startSignal ?? 0)
  useEffect(() => {
    if (startSignal === undefined || startSignal <= seenStart.current) return
    seenStart.current = startSignal
    setDraft(startInstruction ?? '')
  }, [startSignal, startInstruction])
  const arranged = arrangeBlocks(work.channel, work.blocks)
  const selectedBlock = selectedId === undefined
    ? undefined
    : work.blocks.find(block => block.id === selectedId)
  const quote = selectedBlock === undefined ? undefined : selectionFor(selectedBlock)

  function choose(blockId: string): void {
    if (!work.blocks.some(item => item.id === blockId)) return
    setSelectedId(blockId)
    setNotice(undefined)
  }

  function clearSelection(): void {
    setSelectedId(undefined)
  }

  async function send(event: FormEvent): Promise<void> {
    event.preventDefault()
    const text = draft.trim()
    if (text.length === 0 || sending) return
    const attachment = quote
    setSending(true)
    setNotice(undefined)
    setLines(current => [...current, { role: 'user', text, ...(attachment !== undefined ? { selection: attachment } : {}) }])
    try {
      const result = await completeTurn(work.id, text, attachment)
      if (result.unavailable !== undefined) {
        setNotice(t('turnUnavailable'))
        return
      }
      const shown = visiblePatches(attachment, result.patches)
      if (result.prose.trim().length > 0) {
        setLines(current => [...current, { role: 'assistant', text: result.prose }])
      }
      if (shown.length === 0) return
      setPending(shown)
      setDraft('')
    } catch {
      setNotice(t('turnFailed'))
    } finally {
      setSending(false)
    }
  }

  async function accept(patch: Patch): Promise<void> {
    const outcome = await onAccept(patch)
    if (outcome.status !== 'accepted') {
      setNotice(t('stalePatch'))
      return
    }
    setPending(current => current.filter(item => item.blockId !== patch.blockId || item.baseRevision !== patch.baseRevision))
    setNotice(undefined)
  }

  function reject(patch: Patch): void {
    setPending(current => current.filter(item => item !== patch))
    setNotice(undefined)
  }

  const chars = work.blocks.reduce((sum, block) => sum + [...block.text.trim()].length, 0)
  const hasDraftBody = work.blocks.some(block => block.kind !== 'cover' && block.text.trim().length > 0)
  // Only a WeChat article has a reader frame to preview; elsewhere the paper is
  // the only face, so the switch is not offered.
  const canPreview = work.channel === 'wx'
  const view = canPreview && sheetView === 'preview' ? 'preview' : 'draft'
  // The conversation is the left column and the paper is the right one. In a
  // stacked (narrow) panel the paper stays first, so the draft is not pushed
  // below a long transcript; the stylesheet flips the order there.
  const talk = mirror !== undefined && work.sessionId !== undefined && work.sessionId.length > 0 ? (
    <LiveTalk
      t={t}
      work={work}
      port={mirror}
      buildPrompt={buildPrompt ?? (instruction => briefPrompt(work.brief, { instruction }))}
      selectionQuote={quote?.quote}
      {...(quote !== undefined ? { selection: quote } : {})}
      onClearSelection={clearSelection}
      {...(onAdopt !== undefined ? { onAdopt } : {})}
      {...(onRebuildSession !== undefined ? { onRebuild: onRebuildSession } : {})}
      {...(versions !== undefined ? { nextVersion: (versions[0]?.n ?? 0) + 1 } : {})}
      {...(currentVersion !== undefined ? { currentVersion } : {})}
      {...(materialChars !== undefined ? { materialChars } : {})}
      {...(materialKey !== undefined ? { materialKey } : {})}
      {...(startSignal !== undefined ? { startSignal } : {})}
      {...(startInstruction !== undefined ? { startInstruction } : {})}
    />
  ) : (
    <form className="dsh-matrix-studio-talk" aria-label={t('talk')} onSubmit={event => { void send(event) }} data-talk="offline">
      <p className="dsh-matrix-studio-hint" data-bound-session={work.sessionId ?? ''}>
        {work.sessionId === undefined ? t('sessionMissing') : t('boundSession', { id: work.sessionId })}
      </p>
      <div className="dsh-matrix-studio-transcript" aria-label={t('transcript')}>
        {lines.map((line, index) => (
          <p
            key={`${line.role}-${index}`}
            data-role={line.role}
            data-line-block={line.selection?.blockId ?? ''}
            data-line-revision={line.selection !== undefined ? String(line.selection.revision) : ''}
            data-line-quote={line.selection?.quote ?? ''}
          >
            {line.text}
          </p>
        ))}
      </div>
      {quote !== undefined ? (
        <span className="dsh-matrix-studio-quote" data-selection={quote.blockId} data-revision={quote.revision} data-quote={quote.quote}>
          <span>{quote.quote}</span>
          <button type="button" onClick={clearSelection}>{t('clearSelection')}</button>
        </span>
      ) : (
        <span className="dsh-matrix-studio-hint" data-selection="none">{t('noBlockSelected')}</span>
      )}
      <label className="dsh-matrix-studio-ask">
        <span>{t('askBlock')}</span>
        <textarea
          aria-label={t('askBlock')}
          placeholder={t('askPlaceholder')}
          rows={3}
          value={draft}
          onChange={event => { setDraft(event.target.value) }}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }
          }}
        />
      </label>
      <div className="dsh-matrix-studio-actions">
        <button type="submit" className="dsh-matrix-studio-primary" disabled={sending}>{t('sendTurn')}</button>
      </div>
      {notice !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{notice}</span></p> : null}
    </form>
  )
  return (
    <div className="dsh-matrix-studio-canvas" data-canvas="open">
      {talk}
      <div className="dsh-matrix-studio-canvas-main">
        {brief}
        <article className="dsh-matrix-studio-sheet" aria-label={t('draft')}>
          <div className="dsh-matrix-studio-sheet-head">
            <div className="dsh-matrix-studio-sheet-title">
              <div className="dsh-matrix-studio-sheet-view" role="tablist" aria-label={t('viewSwitch')}>
                <button
                  type="button"
                  role="tab"
                  data-view="draft"
                  aria-selected={view === 'draft'}
                  onClick={() => { setSheetView('draft') }}
                >
                  <Glyph name="file" size={12} />{t('draft')}
                </button>
                {canPreview ? (
                  <button
                    type="button"
                    role="tab"
                    data-view="preview"
                    aria-selected={view === 'preview'}
                    title={t('previewToggleHint')}
                    onClick={() => { setSheetView('preview') }}
                  >
                    <Glyph name="phone" size={12} />{t('previewToggle')}
                  </button>
                ) : null}
              </div>
              {chars > 0 ? <span className="dsh-matrix-studio-sheet-count">{t('workChars', { n: chars })}</span> : null}
            </div>
            {actions}
          </div>
          {versions !== undefined && onReadVersion !== undefined && onRestoreVersion !== undefined && onCompareVersion !== undefined ? (
            <VersionStrip
              t={t}
              versions={versions}
              current={currentVersion}
              loading={versionsLoading === true}
              error={versionsError}
              reading={readingVersion}
              comparing={comparingVersion}
              onRead={onReadVersion}
              onRestore={onRestoreVersion}
              onCompare={onCompareVersion}
            />
          ) : null}
          <div className="dsh-matrix-studio-sheet-body" data-sheet-view={view} role="tabpanel">
            {view === 'preview' ? (
              <PhonePreview
                t={t}
                title={title}
                blocks={reading ?? work.blocks}
                {...(previewTheme === undefined ? {} : { theme: previewTheme })}
                {...(linksKept === undefined ? {} : { linksKept })}
              />
            ) : (
              <>
                <Note
                  t={t}
                  work={work}
                  arranged={arranged}
                  selectedId={reading === undefined ? quote?.blockId : undefined}
                  pending={reading === undefined ? pending : []}
                  onChoose={reading === undefined ? choose : () => undefined}
                  onAccept={accept}
                  onReject={reject}
                  {...(reading !== undefined ? { readonlyBlocks: reading } : {})}
                />
                {diff !== undefined ? <VersionDiff t={t} rows={[...diff]} /> : null}
              </>
            )}
          </div>
          {work.evidence.length > 0 ? (
            <div className="dsh-matrix-studio-evidence-block">
              <h3>{t('evidence')}</h3>
              <ul className="dsh-matrix-studio-evidence" aria-label={t('evidence')}>
                {work.evidence.map(item => (
                  <li key={item.id}><Glyph name="pin" size={13} /><span>{item.excerpt}</span></li>
                ))}
              </ul>
            </div>
          ) : null}
          {publish !== undefined ? (
            <PublishBar t={t} work={work} title={title} locked={pending.length > 0} publish={publish} />
          ) : null}
          {wxDraft !== undefined ? (
            <WxDraftBar t={t} work={work} locked={pending.length > 0} hasBody={hasDraftBody} draft={wxDraft} />
          ) : null}
        </article>
      </div>
    </div>
  )
}

function WxDraftBar({
  t, work, locked, hasBody, draft,
}: {
  t: Translate
  work: Work
  locked: boolean
  hasBody: boolean
  draft: WxDraftControls
}): ReactNode {
  const [cover, setCover] = useState<CoverUpload | undefined>(undefined)
  const [askCover, setAskCover] = useState(false)
  const blockSource = work.blocks.find(block => block.kind === 'source')?.text ?? ''
  const [sourceWork, setSourceWork] = useState(work.id)
  const [sourceUrl, setSourceUrl] = useState(blockSource)
  // Gate-level overrides. They start from the account's draft defaults and are
  // sent with the write; leaving them alone keeps the channel default in force.
  const [author, setAuthor] = useState(draft.author ?? '')
  const [openComment, setOpenComment] = useState(draft.openComment === true)
  const [fansOnly, setFansOnly] = useState(draft.fansOnlyComment === true)
  const [digest, setDigest] = useState(draft.digest ?? '')
  if (work.id !== sourceWork) {
    setSourceWork(work.id)
    setSourceUrl(work.blocks.find(block => block.kind === 'source')?.text ?? '')
    setAuthor(draft.author ?? '')
    setOpenComment(draft.openComment === true)
    setFansOnly(draft.fansOnlyComment === true)
    setDigest(draft.digest ?? '')
  }
  if (!draft.available) {
    return (
      <div className="dsh-matrix-studio-draft-closed" data-draft="closed">
        <div className="dsh-matrix-studio-draft-closed-copy">
          <Glyph name="alert" size={15} />
          <p className="dsh-matrix-studio-hint">{t('draftUnavailable')}</p>
        </div>
        <button type="button" data-action="open-config" onClick={draft.onOpenConfig}>{t('openConfig')}</button>
      </div>
    )
  }
  if (work.status === '已交付' || (work.status === '待复核' && work.receipt?.fidelity === 'unread')) {
    return <DraftReceipt t={t} work={work} {...(draft.onRecheck === undefined ? {} : { onRecheck: draft.onRecheck })} />
  }
  async function chooseCover(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0]
    if (file === undefined || (file.type !== 'image/jpeg' && file.type !== 'image/png')) {
      setCover(undefined)
      setAskCover(true)
      return
    }
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (bytes.length === 0 || bytes.length > 2_000_000) {
      setCover(undefined)
      setAskCover(true)
      return
    }
    let binary = ''
    for (const byte of bytes) binary += String.fromCharCode(byte)
    setCover({ filename: file.name, mime: file.type, base64: btoa(binary) })
    setAskCover(false)
  }
  const gate = (
    <section className="dsh-matrix-studio-draft-gate" data-draft="ready">
      <header className="dsh-matrix-studio-draft-head">
        <div>
          <h3>{t('draftGateTitle')}</h3>
          <p className="dsh-matrix-studio-hint">{t('draftGateHint')}</p>
        </div>
        {draft.version !== undefined ? (
          <span className="dsh-matrix-studio-chip" data-draft-version={draft.version}>
            {t('draftVersion', { n: draft.version })}
          </span>
        ) : null}
      </header>
      <div className="dsh-matrix-studio-draft-layout">
        <label
          className="dsh-matrix-studio-cover-drop"
          data-has-cover={cover !== undefined ? 'true' : 'false'}
        >
          <input
            type="file"
            accept="image/jpeg,image/png"
            data-action="upload-cover"
            aria-label={t('uploadCover')}
            onChange={event => { void chooseCover(event) }}
          />
          {cover !== undefined ? (
            <div className="dsh-matrix-studio-cover-preview">
              <img
                src={`data:${cover.mime};base64,${cover.base64}`}
                alt={cover.filename}
                className="dsh-matrix-studio-cover-thumb"
              />
              <div className="dsh-matrix-studio-cover-meta">
                <span className="dsh-matrix-studio-cover-badge" data-cover="chosen">
                  <Glyph name="check" size={12} />
                  {t('coverChosen')}
                </span>
                <span className="dsh-matrix-studio-cover-name">{cover.filename}</span>
                <span className="dsh-matrix-studio-cover-replace">{t('coverReplace')}</span>
              </div>
            </div>
          ) : (
            <div className="dsh-matrix-studio-cover-empty">
              <span className="dsh-matrix-studio-cover-icon" aria-hidden="true"><Glyph name="image" size={20} /></span>
              <span className="dsh-matrix-studio-cover-title">{t('coverDropTitle')}</span>
              <span className="dsh-matrix-studio-hint">{t('coverDropHint')}</span>
            </div>
          )}
        </label>
        <div className="dsh-matrix-studio-draft-fields">
          <div className="dsh-matrix-studio-draft-grid">
            <label className="dsh-matrix-studio-cover-picker">
              <span>{t('authorLabel')}</span>
              <input
                aria-label={t('authorLabel')}
                data-action="draft-author"
                maxLength={16}
                value={author}
                onChange={event => {
                  const next = event.target.value
                  setAuthor(next)
                  draft.onSettings?.({ author: next, openComment, fansOnlyComment: fansOnly })
                }}
              />
            </label>
            <label className="dsh-matrix-studio-cover-picker">
              <span>{t('sourceUrl')}</span>
              <input
                aria-label={t('sourceUrl')}
                data-action="source-url"
                value={sourceUrl}
                placeholder={draft.defaultSourceUrl ?? t('sourceUrlHint')}
                onChange={event => { setSourceUrl(event.target.value) }}
              />
            </label>
          </div>
          <label className="dsh-matrix-studio-cover-picker">
            <span>{t('digestLabel')}</span>
            <input
              aria-label={t('digestLabel')}
              data-action="draft-digest"
              maxLength={120}
              value={digest}
              placeholder={t('digestPlaceholder')}
              onChange={event => { setDigest(event.target.value) }}
            />
          </label>
          <div className="dsh-matrix-studio-draft-toggles">
            <label className="dsh-matrix-studio-check">
              <span>{t('openComment')}</span>
              <input
                aria-label={t('openComment')}
                data-action="draft-open-comment"
                type="checkbox"
                checked={openComment}
                onChange={event => {
                  const next = event.target.checked
                  setOpenComment(next)
                  draft.onSettings?.({ author, openComment: next, fansOnlyComment: fansOnly })
                }}
              />
            </label>
            <label className="dsh-matrix-studio-check" data-locked={openComment ? 'false' : 'true'}>
              <span>{t('fansOnlyComment')}</span>
              <input
                aria-label={t('fansOnlyComment')}
                data-action="draft-fans-only"
                type="checkbox"
                checked={openComment && fansOnly}
                disabled={!openComment}
                onChange={event => {
                  const next = event.target.checked
                  setFansOnly(next)
                  draft.onSettings?.({ author, openComment, fansOnlyComment: next })
                }}
              />
            </label>
          </div>
        </div>
      </div>
      {draft.staleVersion === true ? (
        <p role="alert" className="dsh-matrix-studio-alert" data-draft="stale-version">
          <span>{t('draftStaleVersion')}</span>
        </p>
      ) : null}
      {draft.styleUnverified === true ? (
        <p className="dsh-matrix-studio-hint" data-draft="style-unverified">{t('styleUnverified')}</p>
      ) : null}
      {locked ? <p className="dsh-matrix-studio-hint">{t('deliverNeedsClean')}</p> : null}
      {askCover ? <p role="alert" className="dsh-matrix-studio-alert" data-draft="needs-cover"><span>{t('needCover')}</span></p> : null}
      {draft.notice !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{draft.notice}</span></p> : null}
      <div className="dsh-matrix-studio-draft-foot">
        <span className="dsh-matrix-studio-hint">{t('draftStop')}</span>
        <button
          type="button"
          className="dsh-matrix-studio-primary dsh-matrix-studio-wx-deliver"
          data-action="write-draft"
          disabled={locked}
          onClick={() => {
            if (locked) return
            if (cover === undefined) {
              setAskCover(true)
              return
            }
            setAskCover(false)
            draft.onWrite(cover, sourceUrl, draft.version, { author, openComment, fansOnlyComment: fansOnly, digest })
          }}
        >
          {t('writeDraft')}
        </button>
      </div>
    </section>
  )
  if (!hasBody && work.status === '创作中') {
    return (
      <details className="dsh-matrix-studio-draft-fold" data-draft-fold="collapsed">
        <summary>
          <span className="dsh-matrix-studio-draft-fold-title">{t('draftGateTitle')}</span>
          <span className="dsh-matrix-studio-hint">{t('draftGateFold')}</span>
        </summary>
        {gate}
      </details>
    )
  }
  return gate
}

function bodyText(work: Work): string {
  return work.blocks
    .filter(block => block.kind === 'paragraph')
    .map(block => block.text.trim())
    .filter(text => text.length > 0)
    .join('\n\n')
}

function PublishBar({
  t, work, title, locked, publish,
}: {
  t: Translate
  work: Work
  title: string
  locked: boolean
  publish: PublishControls
}): ReactNode {
  if (publish.blocked !== undefined) {
    const message = publish.blocked === 'captcha' ? t('failureCaptcha') : t('failureLoggedOut')
    return (
      <div data-publish="blocked" data-failure={publish.blocked}>
        <p role="alert" className="dsh-matrix-studio-alert"><span>{message}</span></p>
        <button type="button" data-action="open-config" onClick={publish.onOpenConfig}>{t('openConfig')}</button>
      </div>
    )
  }
  if (work.status === '待复核') {
    return <p data-publish="review">{t('reviewStopped')}</p>
  }
  if (work.status === '已交付') return null
  if (work.status === '待确认') {
    return (
      <div data-publish="ready">
        <p className="dsh-matrix-studio-hint">{t('publishReady')}</p>
        <div className="dsh-matrix-studio-preview">
          <p><span>{t('publishAccount')}</span> <strong data-publish-account="">{publish.account ?? ''}</strong></p>
          <p><strong data-publish-title="">{title}</strong></p>
          <p data-publish-body="">{bodyText(work)}</p>
        </div>
        <button
          type="button"
          className="dsh-matrix-studio-primary"
          data-action="confirm-submit"
          disabled={locked}
          onClick={publish.onSubmit}
        >
          {t('confirmSubmit')}
        </button>
        {locked ? <p className="dsh-matrix-studio-hint">{t('deliverNeedsClean')}</p> : null}
        {publish.notice !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{publish.notice}</span></p> : null}
      </div>
    )
  }
  return (
    <div data-publish="fill">
      <button
        type="button"
        className="dsh-matrix-studio-primary"
        data-action="deliver"
        disabled={locked}
        onClick={publish.onFill}
      >
        {t('deliver')}
      </button>
      {locked ? <p className="dsh-matrix-studio-hint">{t('deliverNeedsClean')}</p> : null}
      {publish.notice !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{publish.notice}</span></p> : null}
    </div>
  )
}

function Note({
  t, work, arranged, selectedId, pending, onChoose, onAccept, onReject, readonlyBlocks,
}: {
  t: Translate
  work: Work
  arranged: ReturnType<typeof arrangeBlocks>
  selectedId: string | undefined
  pending: Patch[]
  onChoose: (blockId: string) => void
  onAccept: (patch: Patch) => Promise<void>
  onReject: (patch: Patch) => void
  /** When present, this version is shown read-only instead of the current body. */
  readonlyBlocks?: readonly { id: string; kind: string; revision: number; text: string }[]
}): ReactNode {
  if (readonlyBlocks !== undefined) {
    const older = arrangeBlocks(work.channel, readonlyBlocks.map(block => ({ ...block })))
    const shown = [
      older.title,
      older.digest,
      older.source,
      ...older.body,
      older.tags,
    ].filter((block): block is NonNullable<typeof block> => block !== undefined)
    return (
      <div className="dsh-matrix-studio-note" data-layout={work.channel} data-note="readonly">
        <p className="dsh-matrix-studio-hint" data-readonly-note="">{t('versionReadonly')}</p>
        {shown.length === 0 ? <p className="dsh-matrix-studio-hint">{t('noBlocks')}</p> : null}
        {shown.map(block => (
          <div key={block.id} className="dsh-matrix-studio-block-wrap" data-kind={block.kind} data-readonly="true">
            <div className="dsh-matrix-studio-block" data-block-id={block.id} data-kind={block.kind} data-revision={block.revision}>
              {block.text}
            </div>
          </div>
        ))}
      </div>
    )
  }
  const blocks = [
    arranged.cover,
    arranged.title,
    arranged.digest,
    arranged.source,
    ...arranged.paragraphs,
    arranged.tags,
  ].filter((block): block is NonNullable<typeof block> => block !== undefined)
  return (
    <div className="dsh-matrix-studio-note" data-layout={work.channel}>
      {arranged.cover !== undefined ? (
        <div className="dsh-matrix-studio-cover" data-kind="cover">
          <BlockView t={t} block={arranged.cover} selected={selectedId === arranged.cover.id} pending={pending} onChoose={onChoose} onAccept={onAccept} onReject={onReject} />
        </div>
      ) : null}
      {blocks.filter(block => block.kind !== 'cover').map(block => (
        <BlockView
          key={block.id}
          t={t}
          block={block}
          selected={selectedId === block.id}
          pending={pending}
          onChoose={onChoose}
          onAccept={onAccept}
          onReject={onReject}
        />
      ))}
      {blocks.length === 0 ? (
        work.channel === 'wx' ? (
          <div className="dsh-matrix-studio-sheet-empty" data-empty="blocks">
            <span className="dsh-matrix-studio-sheet-empty-mark" aria-hidden="true"><Glyph name="file" size={20} /></span>
            <p className="dsh-matrix-studio-sheet-empty-title">{t('sheetEmptyTitle')}</p>
            <p className="dsh-matrix-studio-hint">{t('sheetEmptyHint')}</p>
          </div>
        ) : (
          <p className="dsh-matrix-studio-hint">{t('noBlocks')}</p>
        )
      ) : null}
    </div>
  )
}

function BlockView({
  t, block, selected, pending, onChoose, onAccept, onReject,
}: {
  t: Translate
  block: { id: string; kind: string; revision: number; text: string }
  selected: boolean
  pending: Patch[]
  onChoose: (blockId: string) => void
  onAccept: (patch: Patch) => Promise<void>
  onReject: (patch: Patch) => void
}): ReactNode {
  const patch = pending.find(item => item.blockId === block.id)
  const stale = patch !== undefined && patch.baseRevision !== block.revision
  const Tag = block.kind === 'title' ? 'h3' : 'div'
  return (
    <Tag className="dsh-matrix-studio-block-wrap" data-kind={block.kind}>
      <button
        type="button"
        className="dsh-matrix-studio-block"
        data-block-id={block.id}
        data-kind={block.kind}
        data-revision={block.revision}
        aria-pressed={selected}
        aria-label={block.text.length > 0 ? undefined : t('emptyCover')}
        onClick={() => { onChoose(block.id) }}
      >
        {block.text}
      </button>
      {patch !== undefined ? (
        <div className="dsh-matrix-studio-suggest" data-suggest={block.id} data-state={stale ? 'stale' : 'pending'}>
          <p>{patch.replacement}</p>
          {stale ? <p className="dsh-matrix-studio-hint">{t('stalePatch')}</p> : null}
          <span className="dsh-matrix-studio-actions">
            <button type="button" className="dsh-matrix-studio-primary" data-action="accept" data-block-id={block.id} onClick={() => { void onAccept(patch) }}>
              {t('acceptPatch')}
            </button>
            <button type="button" data-action="reject" data-block-id={block.id} onClick={() => { onReject(patch) }}>
              {t('rejectPatch')}
            </button>
          </span>
        </div>
      ) : null}
    </Tag>
  )
}
