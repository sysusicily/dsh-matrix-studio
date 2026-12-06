/**
 * The canvas's conversation column, bound to the work's real harness session.
 *
 * It shows the same events the chat panel shows, so the two cannot drift. A
 * turn goes through the host session; the offline form in `canvas.tsx` stays
 * for hosts that have no session service.
 */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { MirrorPort } from './mirror-port.js'
import { newRequestId } from './mirror-port.js'
import { mirrorAvailability, mirrorFrom, type MirrorModel, type MirrorRow } from './session-mirror.js'
import { AdoptButton } from './versions.js'
import { Glyph } from './glyphs.js'
import type { Selection } from '../shared/patch.js'
import type { Work } from '../shared/work.js'
import type { StudioKey } from './locales.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

export interface LiveTalkProps {
  t: Translate
  work: Work
  port: MirrorPort
  /** Prompt text for one turn: brief, then materials, then the instruction. */
  buildPrompt: (instruction: string) => string
  /** Selected block, shown as an attachment on the outgoing turn. */
  selectionQuote?: string | undefined
  /** The whole selection, so a block edit can name the block and its revision. */
  selection?: Selection | undefined
  onClearSelection: () => void
  /** Number the next adoption would produce, shown on each assistant row. */
  nextVersion?: number | undefined
  /** Current body version, so the hint can name where it came from. */
  currentVersion?: number | undefined
  /** Adopt one assistant answer. Absent hides the control. */
  onAdopt?: ((markdown: string) => void) | undefined
  /**
   * Rebuild a session the work points at but the host no longer has. Absent
   * hides the rebuild button.
   */
  onRebuild?: (() => void) | undefined
  /** Characters the material will add to this turn; shown before the first send. */
  materialChars?: number | undefined
  /**
   * Identifies the current material set. A new set needs a fresh confirmation,
   * so agreeing once is not taken as agreeing to later material.
   */
  materialKey?: string | undefined
  /** Bumped when the topic card asks for the first draft. */
  startSignal?: number | undefined
  /** Instruction that accompanies the brief on that first turn. */
  startInstruction?: string | undefined
}

function rowClass(row: MirrorRow): string {
  return row.kind === 'user'
    ? 'dsh-matrix-studio-live-row dsh-matrix-studio-live-mine'
    : row.kind === 'tool'
      ? 'dsh-matrix-studio-live-row dsh-matrix-studio-live-tool'
      : 'dsh-matrix-studio-live-row dsh-matrix-studio-live-assistant'
}

/**
 * Add the selected block to a turn. The model is told which block it is and its
 * revision, so the answer can be applied as a patch rather than a new body.
 */
export function withSelection(prompt: string, selection: Selection | undefined): string {
  if (selection === undefined) return prompt
  const quote = selection.quote.trim()
  return [
    prompt,
    `【这一轮只改这一段 · block ${selection.blockId} · revision ${selection.revision}】`,
    quote.length > 0 ? quote : '（空段落）',
  ].join('\n\n')
}

/** One conversation column over a host session. */
export function LiveTalk({
  t, work, port, buildPrompt, selectionQuote, selection, onClearSelection,
  nextVersion, currentVersion, onAdopt, onRebuild, materialChars, materialKey,
  startSignal, startInstruction,
}: LiveTalkProps): ReactNode {
  const sessionId = work.sessionId ?? ''
  const [model, setModel] = useState<MirrorModel>(() => mirrorFrom(port.window(sessionId)?.entries ?? []))
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState<string | undefined>(undefined)
  const [loadingOlder, setLoadingOlder] = useState(false)
  /**
   * The material set this page has been told about. Sending material requires
   * agreeing once per set; a changed set asks again, so one agreement is never
   * treated as blanket consent.
   */
  const [agreedKey, setAgreedKey] = useState<string | undefined>(undefined)
  const bodyRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // A session id that the host cannot bind means the conversation is gone. The
  // page says so and offers a rebuild; it never mints a blank one silently.
  const missing = sessionId.length > 0 && !port.exists(sessionId)

  // Follow the window while this work is open; drop the subscription when the
  // work or the session changes so a closed canvas keeps no listener.
  useEffect(() => {
    const read = (): void => { setModel(mirrorFrom(port.window(sessionId)?.entries ?? [])) }
    read()
    if (sessionId.length === 0) return undefined
    const release = port.retain?.(sessionId)
    const unsubscribe = port.subscribe(sessionId, read)
    return () => {
      unsubscribe()
      release?.()
    }
  }, [port, sessionId, work.sessionId])

  // Keep the newest row in view as the answer streams in.
  useEffect(() => {
    const body = bodyRef.current
    if (body === null) return
    body.scrollTop = body.scrollHeight
  }, [model.rows.length])

  /** One turn through the host session. The composer and the first draft share it. */
  async function sendText(text: string): Promise<void> {
    if (text.trim().length === 0 || sending || missing) return
    // Material goes to the model only after one confirmation for this set.
    if (needsMaterialConfirm) {
      setNotice(t('materialConfirmNeeded'))
      return
    }
    setSending(true)
    setNotice(undefined)
    try {
      await port.prompt(sessionId, withSelection(buildPrompt(text), selection), newRequestId())
      setDraft('')
      onClearSelection()
    } catch {
      setNotice(t('turnFailed'))
    } finally {
      setSending(false)
    }
  }

  async function send(event: FormEvent): Promise<void> {
    event.preventDefault()
    await sendText(draft)
  }

  // The topic card's “start writing” produces the first turn. A counter keeps a
  // re-render from sending the same brief twice.
  const startSeen = useRef(0)
  useEffect(() => {
    if (startSignal === undefined || startSignal <= startSeen.current) return
    startSeen.current = startSignal
    void sendText(startInstruction ?? '')
  }, [startSignal]) // eslint-disable-line react-hooks/exhaustive-deps

  async function stop(): Promise<void> {
    setNotice(undefined)
    try {
      await port.cancel(sessionId)
    } catch {
      setNotice(t('turnFailed'))
    }
  }

  async function older(): Promise<void> {
    if (loadingOlder) return
    setLoadingOlder(true)
    try {
      await port.loadOlder(sessionId)
    } catch {
      setNotice(t('turnFailed'))
    } finally {
      setLoadingOlder(false)
    }
  }

  const availability = mirrorAvailability({
    sessionId: work.sessionId,
    hasSessionService: true,
    sessionExists: sessionId.length === 0 ? undefined : !missing,
  })

  const streaming = model.state.turn !== undefined && !model.state.ended
  const hasMaterial = materialChars !== undefined && materialChars > 0
  const needsMaterialConfirm = hasMaterial && materialKey !== undefined && agreedKey !== materialKey

  if (!availability.available && availability.reason === 'missing-session') {
    return (
      <div className="dsh-matrix-studio-talk" data-talk="missing">
        <p role="alert" className="dsh-matrix-studio-alert" data-mirror="missing">
          <span>{t('mirrorSessionLost')}</span>
        </p>
        {onRebuild !== undefined ? (
          <button type="button" data-action="rebuild-session" onClick={onRebuild}>{t('mirrorRebuild')}</button>
        ) : null}
      </div>
    )
  }

  const quickPrompts = [t('quickFirst'), t('quickTighten'), t('quickVoice')]
  return (
    <form className="dsh-matrix-studio-talk" data-talk="live" aria-label={t('talk')} onSubmit={event => { void send(event) }}>
      <header className="dsh-matrix-studio-talk-head">
        <span className="dsh-matrix-studio-talk-mark" aria-hidden="true"><Glyph name="create" size={15} /></span>
        <div className="dsh-matrix-studio-talk-intro">
          <span className="dsh-matrix-studio-talk-title">{t('assistant')}</span>
          <span className="dsh-matrix-studio-hint" data-bound-session={sessionId}>
            {t('boundSession', { id: sessionId })}
          </span>
        </div>
        <span className="dsh-matrix-studio-talk-state" data-streaming={streaming ? 'true' : 'false'}>
          <span className="dsh-matrix-studio-pulse" aria-hidden="true" />
          {streaming ? t('mirrorStreaming') : t('talkReady')}
        </span>
      </header>
      <div
        className="dsh-matrix-studio-transcript"
        aria-label={t('transcript')}
        ref={bodyRef}
        data-mirror="live"
        onScroll={event => {
          // Reaching the top asks the host for the page before this one.
          const element = event.currentTarget
          if (element.scrollTop <= 8) void older()
        }}
      >
        {model.rows.length === 0 ? (
          <div className="dsh-matrix-studio-talk-empty" data-empty-transcript="">
            <p className="dsh-matrix-studio-talk-empty-title">{t('assistantLead')}</p>
            <p className="dsh-matrix-studio-hint">{t('mirrorEmpty')}</p>
            <div className="dsh-matrix-studio-quick">
              {quickPrompts.map(prompt => (
                <button
                  key={prompt}
                  type="button"
                  className="dsh-matrix-studio-quick-prompt"
                  onClick={() => {
                    setDraft(prompt)
                    textareaRef.current?.focus()
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : model.rows.map(row => (
          <div
            key={row.key}
            className={rowClass(row)}
            data-role={row.kind}
            data-tool={row.tool ?? ''}
            data-stopped={row.stopped === true ? 'true' : ''}
            data-streaming={row.streaming === true ? 'true' : ''}
          >
            {row.kind === 'tool'
              ? <span className="dsh-matrix-studio-live-tool-line">{row.tool ?? 'tool'} · {row.text}</span>
              : <span>{row.text}</span>}
            {row.stopped === true ? (
              <span className="dsh-matrix-studio-hint" data-stopped-note="">{t('mirrorStopped')}</span>
            ) : null}
            {row.kind === 'assistant' && onAdopt !== undefined && nextVersion !== undefined && row.stopped !== true ? (
              <AdoptButton
                t={t}
                nextVersion={nextVersion}
                fromVersion={currentVersion}
                disabled={row.streaming === true}
                onAdopt={() => { onAdopt(row.text) }}
              />
            ) : null}
          </div>
        ))}
        {streaming ? <p className="dsh-matrix-studio-hint" data-streaming="">{t('mirrorStreaming')}</p> : null}
        {loadingOlder ? <p className="dsh-matrix-studio-hint" data-loading-older="">{t('loading')}</p> : null}
      </div>
      <div className="dsh-matrix-studio-composer">
        {selectionQuote !== undefined ? (
          <span className="dsh-matrix-studio-quote">
            <span>{selectionQuote}</span>
            <button type="button" onClick={onClearSelection}>{t('clearSelection')}</button>
          </span>
        ) : (
          <span className="dsh-matrix-studio-hint" data-selection="none">{t('noBlockSelected')}</span>
        )}
        <label className="dsh-matrix-studio-ask">
          <span>{t('askBlock')}</span>
          <textarea
            ref={textareaRef}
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
        <div className="dsh-matrix-studio-actions dsh-matrix-studio-composer-actions">
          <span className="dsh-matrix-studio-hint dsh-matrix-studio-composer-hint">{t('composerKeyHint')}</span>
          {streaming ? (
            <button type="button" data-action="stop-turn" onClick={() => { void stop() }}>{t('stopTurn')}</button>
          ) : null}
          <button type="submit" className="dsh-matrix-studio-primary" data-action="send-turn" disabled={sending || needsMaterialConfirm}>
            {t('sendTurn')}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      {needsMaterialConfirm ? (
        <div className="dsh-matrix-studio-material-confirm" data-material="confirm">
          <span>{t('materialConfirmAsk', { n: materialChars ?? 0 })}</span>
          <button
            type="button"
            data-action="confirm-material"
            onClick={() => { setAgreedKey(materialKey); setNotice(undefined) }}
          >
            {t('materialConfirmOk')}
          </button>
        </div>
      ) : null}
      {notice !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{notice}</span></p> : null}
    </form>
  )
}
